// Servicio centralizado para obtener y cachear la tasa oficial del BCV (Banco Central de Venezuela)
export const API_URL_BCV = 'https://ve.dolarapi.com/v1/dolares/oficial';
const CACHE_KEY_BCV = 'cognilink_bcv_tasa_cache';
const REFRESH_INTERVAL_MS = 60 * 60 * 1000; // 1 hora

export interface BcvRate {
  valor: number;
  actualizada: string | null;
  fetchedAt?: number;
}

const usdFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const bsFormatter = new Intl.NumberFormat('es-VE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatUsd(amount: number): string {
  return `$${usdFormatter.format(amount)}`;
}

export function formatBs(amountBs: number): string {
  return `Bs. ${bsFormatter.format(amountBs)}`;
}

export function usdToBs(usd: number, bcvRate: number): number {
  return usd * bcvRate;
}

export function formatUsdAsBs(usd: number, bcvRate: number): string {
  return formatBs(usdToBs(usd, bcvRate));
}

export function formatBcvDate(iso: string | null): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat('es-VE', { dateStyle: 'short' }).format(parsed);
}

export function readCachedBcvRate(): BcvRate | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY_BCV);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BcvRate;
    return parsed && typeof parsed.valor === 'number' && parsed.valor > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function saveCachedBcvRate(rate: BcvRate): void {
  try {
    localStorage.setItem(CACHE_KEY_BCV, JSON.stringify(rate));
  } catch {
    /* almacenamiento no disponible */
  }
}

let pendingFetch: Promise<BcvRate | null> | null = null;

/**
 * Consulta la tasa oficial BCV más reciente vía DolarApi Venezuela
 * y guarda en localStorage con respaldo ante fallos de red.
 */
export async function fetchLatestBcvRate(): Promise<BcvRate | null> {
  if (pendingFetch) {
    return pendingFetch;
  }

  pendingFetch = (async () => {
    try {
      const res = await fetch(API_URL_BCV, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        promedio?: number | string | null;
        venta?: number | string | null;
        compra?: number | string | null;
        fechaActualizacion?: string | null;
      };
      const valor = Number(data.promedio ?? data.venta ?? data.compra);
      if (!Number.isFinite(valor) || valor <= 0) {
        throw new Error('Tasa BCV inválida');
      }

      const nextRate: BcvRate = {
        valor,
        actualizada: data.fechaActualizacion ?? new Date().toISOString(),
        fetchedAt: Date.now(),
      };
      saveCachedBcvRate(nextRate);
      return nextRate;
    } catch (err) {
      console.warn('[bcv] No se pudo consultar la tasa BCV:', err);
      return readCachedBcvRate();
    } finally {
      pendingFetch = null;
    }
  })();

  return pendingFetch;
}

/**
 * Mantiene la tasa BCV sincronizada automáticamente al cargar la tienda,
 * cada hora, al recuperar conexión y al volver a enfocar la pestaña si expiró la caché.
 */
export function startBcvAutoUpdater(onRate: (rate: BcvRate) => void): () => void {
  let cancelled = false;

  const sync = async () => {
    const rate = await fetchLatestBcvRate();
    if (!cancelled && rate) {
      onRate(rate);
    }
  };

  void sync();

  const timer = window.setInterval(() => {
    void sync();
  }, REFRESH_INTERVAL_MS);

  const handleOnline = () => {
    void sync();
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState !== 'visible') return;
    const cached = readCachedBcvRate();
    if (!cached?.fetchedAt || Date.now() - cached.fetchedAt >= REFRESH_INTERVAL_MS) {
      void sync();
    }
  };

  window.addEventListener('online', handleOnline);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    cancelled = true;
    window.clearInterval(timer);
    window.removeEventListener('online', handleOnline);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}
