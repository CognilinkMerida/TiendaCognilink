export interface OrderTicketItem {
  name: string;
  qty: number;
  price: number | null;
}

export interface OrderTicketInput {
  orderCode: string;
  customerName: string;
  customerPhone?: string;
  deliveryMethod: string;
  deliveryAddress?: string;
  paymentMethod: string;
  notes?: string;
  items: OrderTicketItem[];
}

const DEFAULT_WHATSAPP_NUMBER = '584247805075';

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
    '--------------------------------',
    `*Cliente:* ${input.customerName.trim() || 'Por confirmar'}`,
  ];

  if (input.customerPhone?.trim()) {
    lines.push(`*Telefono:* ${input.customerPhone.trim()}`);
  }

  lines.push(`*Entrega:* ${input.deliveryMethod}`);

  if (input.deliveryAddress?.trim()) {
    lines.push(`*Destino / Direccion:* ${input.deliveryAddress.trim()}`);
  }

  lines.push(`*Pago:* ${input.paymentMethod}`);
  lines.push('--------------------------------');
  lines.push(`*Productos (${totalUnits} ${totalUnits === 1 ? 'unidad' : 'unidades'}):*`);

  input.items.forEach((item, index) => {
    const unitPriceLabel =
      item.price == null
        ? 'Precio por confirmar'
        : `$${(item.price * item.qty).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`;
    lines.push(`${index + 1}. ${item.qty}x ${item.name} — ${unitPriceLabel}`);
  });

  lines.push('--------------------------------');

  if (pricedTotal > 0 && hasPendingPrices) {
    lines.push(
      `*Subtotal confirmado:* $${pricedTotal.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} USD (+ articulos por cotizar)`,
    );
  } else if (pricedTotal > 0) {
    lines.push(
      `*Total estimado:* $${pricedTotal.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} USD`,
    );
  } else {
    lines.push('*Total:* Por confirmar con asesor');
  }

  if (pricedTotal >= 20) {
    lines.push('*Envio:* Aplica para envio gratis (compra desde $20 USD)');
  }

  if (input.notes?.trim()) {
    lines.push(`*Notas:* ${input.notes.trim()}`);
  }

  lines.push('');
  lines.push('Hola equipo de Cognilink, confirmo esta orden para coordinar disponibilidad y pago.');

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(ticketText: string): string {
  const digits = getWhatsAppNumber();
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(ticketText)}`;
}
