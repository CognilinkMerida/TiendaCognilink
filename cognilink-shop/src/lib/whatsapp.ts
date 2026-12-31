import { formatBs, formatUsd, formatUsdAsBs } from './bcv';

export interface OrderTicketItem {
  name: string;
  qty: number;
  price: number | null;
}

export interface OrderTicketInput {
  orderCode: string;
  customerName?: string;
  customerPhone?: string;
  deliveryMethod?: string;
  deliveryAddress?: string;
  paymentMethod?: string;
  notes?: string;
  bcvRate?: number | null;
  items: OrderTicketItem[];
}

const DEFAULT_WHATSAPP_NUMBER = '584247805075';

export const STORE_EMAIL = 'cognilink.merida@gmail.com';
export const STORE_INSTAGRAM_URL = 'https://www.instagram.com/cognilink.merida/';
export const STORE_INSTAGRAM_HANDLE = '@cognilink.merida';

export const FREE_SHIPPING_THRESHOLD = 20;

export interface FreeShippingStatus {
  threshold: number;
  qualified: boolean;
  remaining: number;
  progress: number;
}

export function getFreeShippingStatus(confirmedSubtotal: number): FreeShippingStatus {
  const safeTotal = Math.max(0, confirmedSubtotal);
  const qualified = safeTotal >= FREE_SHIPPING_THRESHOLD;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - safeTotal);
  const progress = Math.min(100, Math.round((safeTotal / FREE_SHIPPING_THRESHOLD) * 100));
  return {
    threshold: FREE_SHIPPING_THRESHOLD,
    qualified,
    remaining,
    progress,
  };
}

export function getWhatsAppNumber(): string {
  const raw = ((import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '').trim() || DEFAULT_WHATSAPP_NUMBER;
  return raw.replace(/\D/g, '');
}

export function buildOrderTicket(input: OrderTicketInput): string {
  const dateStr = new Intl.DateTimeFormat('es-VE', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date());

  const pricedTotal = input.items.reduce(
    (sum, item) => sum + (item.price != null ? item.price * item.qty : 0),
    0,
  );
  const hasPendingPrices = input.items.some((item) => item.price == null);
  const totalUnits = input.items.reduce((sum, item) => sum + item.qty, 0);

  const lines: string[] = [
    '*COGNILINK - ORDEN DE COMPRA*',
    `Ticket: #${input.orderCode}`,
    `Fecha: ${dateStr}`,
  ];

  const customerDetails: string[] = [];
  if (input.customerName?.trim()) {
    customerDetails.push(`*Cliente:* ${input.customerName.trim()}`);
  }
  if (input.customerPhone?.trim()) {
    customerDetails.push(`*Telefono:* ${input.customerPhone.trim()}`);
  }
  if (input.deliveryMethod?.trim()) {
    customerDetails.push(`*Entrega:* ${input.deliveryMethod.trim()}`);
  }
  if (input.deliveryAddress?.trim()) {
    customerDetails.push(`*Destino / Direccion:* ${input.deliveryAddress.trim()}`);
  }
  if (input.paymentMethod?.trim()) {
    customerDetails.push(`*Pago:* ${input.paymentMethod.trim()}`);
  }

  if (customerDetails.length > 0) {
    lines.push('--------------------------------', ...customerDetails);
  }

  lines.push('--------------------------------');
  lines.push(`*Productos (${totalUnits} ${totalUnits === 1 ? 'unidad' : 'unidades'}):*`);

  input.items.forEach((item, index) => {
    const unitPriceLabel =
      item.price == null
        ? 'Precio por confirmar'
        : formatUsd(item.price * item.qty);
    lines.push(`${index + 1}. ${item.qty}x ${item.name} — ${unitPriceLabel}`);
  });

  lines.push('--------------------------------');

  if (pricedTotal > 0 && hasPendingPrices) {
    lines.push(`*Subtotal confirmado:* ${formatUsd(pricedTotal)} USD (+ articulos por cotizar)`);
  } else if (pricedTotal > 0) {
    lines.push(`*Total estimado:* ${formatUsd(pricedTotal)} USD`);
  } else {
    lines.push('*Total:* Por confirmar con asesor');
  }

  if (input.bcvRate && input.bcvRate > 0) {
    if (pricedTotal > 0) {
      lines.push(
        `*Equivalente BCV:* ${formatUsdAsBs(pricedTotal, input.bcvRate)} (tasa ${formatBs(input.bcvRate)})`,
      );
    } else {
      lines.push(`*Tasa BCV del dia:* ${formatBs(input.bcvRate)} / USD`);
    }
  }

  lines.push('*Precios:* Calculados siempre a la tasa oficial del BCV.');

  if (getFreeShippingStatus(pricedTotal).qualified) {
    lines.push(`*Envio:* Aplica para envio gratis (compra desde $${FREE_SHIPPING_THRESHOLD} USD)`);
  }

  if (input.notes?.trim()) {
    lines.push(`*Notas:* ${input.notes.trim()}`);
  }

  lines.push('');
  lines.push('Hola equipo de Cognilink, quiero concretar esta orden y coordinar envío y pago.');

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(ticketText: string): string {
  const digits = getWhatsAppNumber();
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(ticketText)}`;
}

export function buildWhatsAppChatUrl(message?: string): string {
  const digits = getWhatsAppNumber();
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
