import { useMemo, useState } from 'react';
import {
  Typography, Box, Button, Stack, IconButton, Container,
  Paper, TextField, Chip, MenuItem, Alert
} from '@mui/material';
import { Link } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import VerifiedIcon from '@mui/icons-material/Verified';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { useShop } from '../store/ShopContext';
import { buildOrderTicket, buildWhatsAppOrderUrl, getWhatsAppNumber } from '../lib/whatsapp';

const DELIVERY_OPTIONS = [
  'Entrega personal (acordar punto)',
  'Zoom (Envío nacional)',
  'MRW (Cobro en destino)',
];

const PAYMENT_OPTIONS = [
  'Pago Móvil',
  'Transferencia bancaria (Provincial / Venezuela)',
  'Binance / USDT',
  'Efectivo USD',
];

function createOrderCode() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CL-${y}${m}${d}-${rand}`;
}

export default function Cart() {
  const { products, cart, updateCartQuantity, removeFromCart, clearCart } = useShop();
  const items = cart.flatMap((entry) => {
    const product = products.find((candidate) => candidate.id === entry.productId);
    return product ? [{ ...product, qty: entry.qty }] : [];
  });

  const [orderCode] = useState(createOrderCode);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState(DELIVERY_OPTIONS[0]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_OPTIONS[0]);
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);
  const confirmedSubtotal = items.reduce(
    (sum, item) => sum + (item.price != null ? item.price * item.qty : 0),
    0,
  );
  const hasPendingPrices = items.some((item) => item.price == null);
  const hasStoreWhatsApp = Boolean(getWhatsAppNumber());

  const ticketText = useMemo(
    () =>
      buildOrderTicket({
        orderCode,
        customerName,
        customerPhone,
        deliveryMethod,
        deliveryAddress,
        paymentMethod,
        notes,
        items: items.map((item) => ({
          name: item.name,
          qty: item.qty,
          price: item.price,
        })),
      }),
    [orderCode, customerName, customerPhone, deliveryMethod, deliveryAddress, paymentMethod, notes, items],
  );

  const whatsappUrl = useMemo(() => buildWhatsAppOrderUrl(ticketText), [ticketText]);

  const handleCopyTicket = async () => {
    try {
      await navigator.clipboard.writeText(ticketText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  /* ═══════════════ EMPTY STATE ═══════════════ */
  if (items.length === 0) {
    return (
      <Container maxWidth="lg" disableGutters>
        <Box sx={{ textAlign: 'center', mb: 5 }}>
          <Typography
            variant="h3"
            color="primary.main"
            sx={{ fontWeight: 800, fontSize: { xs: '2rem', md: '2.8rem' }, mb: 1 }}
          >
            Orden de compra
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: '1.05rem' }}>
            Agrega tus productos al carrito para generar el ticket y enviarlo directo a nuestro WhatsApp
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 4, md: 8 },
            textAlign: 'center',
            borderRadius: 5,
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(0,178,169,0.03) 100%)',
            border: '1px solid rgba(11,27,61,0.06)',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: '-30%',
              right: '-10%',
              width: 400,
              height: 400,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(0,178,169,0.12) 0%, transparent 70%)',
              filter: 'blur(40px)',
              pointerEvents: 'none',
            }}
          />

          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 120,
              height: 120,
              borderRadius: '50%',
              mb: 3,
              background:
                'linear-gradient(135deg, rgba(11,27,61,0.05) 0%, rgba(0,178,169,0.12) 100%)',
              border: '1px solid rgba(0,178,169,0.15)',
            }}
          >
            <ShoppingBagIcon sx={{ fontSize: 56, color: 'secondary.main' }} />
          </Box>

          <Typography variant="h5" color="primary.main" gutterBottom sx={{ fontWeight: 800 }}>
            Tu carrito está vacío
          </Typography>
          <Typography
            color="text.secondary"
            sx={{ mb: 4, maxWidth: 460, mx: 'auto', fontSize: '1rem', lineHeight: 1.6 }}
          >
            Explora el catálogo, selecciona los módulos o equipos que necesitas y arma tu ticket de orden de compra para enviarlo por WhatsApp en un clic.
          </Typography>

          <Stack
            direction="row"
            spacing={2}
            sx={{ justifyContent: 'center', flexWrap: 'wrap', mb: 5, gap: 2 }}
          >
            <Button
              variant="contained"
              color="secondary"
              size="large"
              component={Link}
              to="/productos"
              endIcon={<ArrowForwardIcon />}
              sx={{ px: 4, py: 1.5, fontSize: '1rem' }}
            >
              Explorar catálogo
            </Button>
            <Button
              variant="outlined"
              size="large"
              component={Link}
              to="/"
              sx={{ px: 4, py: 1.5, fontSize: '1rem' }}
            >
              Volver al inicio
            </Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  /* ═══════════════ ORDEN DE COMPRA + TICKET WHATSAPP ═══════════════ */
  return (
    <Container maxWidth="xl" disableGutters>
      {/* Header */}
      <Stack
        direction="row"
        spacing={2}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 4,
          flexWrap: 'wrap',
        }}
      >
        <Box>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 0.5, flexWrap: 'wrap' }}>
            <Typography
              variant="h3"
              color="primary.main"
              sx={{ fontWeight: 800, fontSize: { xs: '2rem', md: '2.6rem' } }}
            >
              Tu orden de compra
            </Typography>
            <Chip
              label={`${totalItems} ${totalItems === 1 ? 'artículo' : 'artículos'}`}
              size="small"
              sx={{
                bgcolor: 'rgba(0,178,169,0.12)',
                color: 'secondary.dark',
                fontWeight: 800,
              }}
            />
            <Chip
              label={`Ticket #${orderCode}`}
              size="small"
              variant="outlined"
              sx={{ fontWeight: 700, borderColor: 'rgba(11,27,61,0.18)' }}
            />
          </Stack>
          <Typography color="text.secondary">
            Ajusta cantidades, completa tus datos y envía el ticket directo al WhatsApp de Cognilink
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Button
            component={Link}
            to="/productos"
            startIcon={<ArrowBackIcon />}
            sx={{
              color: 'text.secondary',
              fontWeight: 700,
              '&:hover': { color: 'secondary.main', bgcolor: 'transparent' },
            }}
          >
            Seguir agregando
          </Button>
          <Button
            onClick={clearCart}
            startIcon={<DeleteIcon />}
            sx={{
              color: 'text.secondary',
              fontWeight: 700,
              '&:hover': { color: '#FF3B5C', bgcolor: 'rgba(255,59,92,0.06)' },
            }}
          >
            Vaciar orden
          </Button>
        </Stack>
      </Stack>

      {/* Layout principal: productos + formulario | ticket WhatsApp */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1.15fr 0.85fr' },
          gap: 4,
          alignItems: 'flex-start',
        }}
      >
        {/* Columna izquierda: Artículos + Datos del cliente */}
        <Stack spacing={3}>
          <Stack spacing={2}>
            {items.map((item) => (
              <Paper
                key={item.id}
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 4,
                  border: '1px solid rgba(11,27,61,0.08)',
                  display: 'flex',
                  gap: 2.5,
                  alignItems: 'center',
                  flexWrap: { xs: 'wrap', sm: 'nowrap' },
                  transition: 'all 0.25s',
                  '&:hover': {
                    borderColor: 'rgba(0,178,169,0.35)',
                    boxShadow: '0 12px 28px -16px rgba(11,27,61,0.15)',
                  },
                }}
              >
                <Box
                  component="img"
                  src={item.image}
                  alt={item.name}
                  sx={{
                    width: { xs: '100%', sm: 108 },
                    height: { xs: 160, sm: 108 },
                    objectFit: 'contain',
                    bgcolor: '#fff',
                    p: 1,
                    border: '1px solid rgba(11,27,61,0.06)',
                    borderRadius: 3,
                    flexShrink: 0,
                  }}
                />

                <Box sx={{ flexGrow: 1, minWidth: 0, width: { xs: '100%', sm: 'auto' } }}>
                  <Chip
                    label={item.category}
                    size="small"
                    sx={{
                      mb: 0.8,
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      bgcolor: 'rgba(11,27,61,0.05)',
                      color: 'primary.main',
                    }}
                  />
                  <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1rem', lineHeight: 1.3 }}>
                    {item.name}
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: 'baseline', mt: 1, flexWrap: 'wrap' }}
                  >
                    <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800, fontSize: '1.05rem' }}>
                      {item.price == null
                        ? 'Precio por confirmar'
                        : `$${(item.price * item.qty).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })} USD`}
                    </Typography>
                    {item.price != null && item.qty > 1 && (
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        (${item.price.toLocaleString('en-US')} c/u)
                      </Typography>
                    )}
                  </Stack>
                </Box>

                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: 'center', ml: { xs: 0, sm: 'auto' } }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      border: '1px solid rgba(11,27,61,0.12)',
                      borderRadius: 2.5,
                      overflow: 'hidden',
                    }}
                  >
                    <IconButton
                      aria-label="Disminuir cantidad"
                      size="small"
                      onClick={() => updateCartQuantity(item.id, item.qty - 1)}
                      sx={{ borderRadius: 0, px: 1 }}
                    >
                      <RemoveIcon fontSize="small" />
                    </IconButton>
                    <Typography
                      sx={{ px: 1.5, fontWeight: 800, minWidth: 32, textAlign: 'center' }}
                    >
                      {item.qty}
                    </Typography>
                    <IconButton
                      aria-label="Aumentar cantidad"
                      size="small"
                      onClick={() => updateCartQuantity(item.id, item.qty + 1)}
                      sx={{ borderRadius: 0, px: 1 }}
                    >
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  <IconButton
                    aria-label="Eliminar de la orden"
                    onClick={() => removeFromCart(item.id)}
                    sx={{
                      color: 'text.secondary',
                      '&:hover': { color: '#FF3B5C', bgcolor: 'rgba(255,59,92,0.08)' },
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Stack>
              </Paper>
            ))}
          </Stack>

          {/* Datos del cliente y envío */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 3.5 },
              borderRadius: 4,
              border: '1px solid rgba(11,27,61,0.08)',
              bgcolor: '#fff',
            }}
          >
            <Typography variant="h5" color="primary.main" sx={{ fontWeight: 800, mb: 0.5 }}>
              Datos para tu orden
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Esta información se incluirá automáticamente dentro del ticket de WhatsApp.
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 2,
              }}
            >
              <TextField
                label="Nombre completo o empresa"
                placeholder="Ej. Carlos Mendoza"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                fullWidth
              />
              <TextField
                label="Teléfono de contacto (WhatsApp)"
                placeholder="Ej. 0412-1234567"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                fullWidth
              />
              <TextField
                select
                label="Método de entrega"
                value={deliveryMethod}
                onChange={(e) => setDeliveryMethod(e.target.value)}
                fullWidth
              >
                {DELIVERY_OPTIONS.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Método de pago preferido"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                fullWidth
              >
                {PAYMENT_OPTIONS.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Stack spacing={2} sx={{ mt: 2 }}>
              <TextField
                label="Ciudad, dirección o agencia Zoom / MRW (opcional)"
                placeholder="Ej. Valencia, Agencia Zoom Av. Bolívar"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                fullWidth
              />
              <TextField
                label="Notas adicionales (opcional)"
                placeholder="Ej. Pines soldados, horario de entrega, dudas técnicas..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                multiline
                minRows={2}
                fullWidth
              />
            </Stack>
          </Paper>
        </Stack>

        {/* Columna derecha: Ticket de Compra + Enlace WhatsApp */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            borderRadius: 4,
            border: '1px solid rgba(11,27,61,0.08)',
            position: { lg: 'sticky' },
            top: { lg: 126 },
            bgcolor: '#fff',
            boxShadow: '0 20px 50px -24px rgba(11,27,61,0.18)',
          }}
        >
          <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center', mb: 2 }}>
            <ReceiptLongIcon sx={{ color: 'secondary.main' }} />
            <Typography variant="h5" color="primary.main" sx={{ fontWeight: 800 }}>
              Ticket de compra
            </Typography>
          </Stack>

          {/* Vista previa estilo ticket */}
          <Box
            component="pre"
            sx={{
              m: 0,
              mb: 2.5,
              p: 2.2,
              borderRadius: 3,
              bgcolor: '#F6F8FC',
              border: '1px dashed rgba(11,27,61,0.18)',
              fontFamily: '"JetBrains Mono", "Consolas", monospace',
              fontSize: '0.78rem',
              lineHeight: 1.55,
              color: 'primary.main',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              maxHeight: 330,
              overflowY: 'auto',
            }}
          >
            {ticketText}
          </Box>

          <Stack spacing={1.2} sx={{ mb: 2.5 }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Typography color="text.secondary" sx={{ fontWeight: 600 }}>
                Total artículos
              </Typography>
              <Typography sx={{ fontWeight: 700 }}>
                {totalItems} {totalItems === 1 ? 'unidad' : 'unidades'}
              </Typography>
            </Stack>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Typography color="text.secondary" sx={{ fontWeight: 600 }}>
                Envío nacional
              </Typography>
              {confirmedSubtotal >= 20 ? (
                <Chip
                  label="GRATIS (+$20)"
                  size="small"
                  sx={{
                    bgcolor: 'rgba(0,178,169,0.12)',
                    color: 'secondary.dark',
                    fontWeight: 800,
                    fontSize: '0.68rem',
                    height: 22,
                  }}
                />
              ) : (
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  Gratis desde $20 USD
                </Typography>
              )}
            </Stack>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Total orden
              </Typography>
              <Typography variant="h5" color="primary.main" sx={{ fontWeight: 800 }}>
                {confirmedSubtotal > 0 && hasPendingPrices
                  ? `$${confirmedSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} + cotizar`
                  : confirmedSubtotal > 0
                    ? `$${confirmedSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD`
                    : 'Por confirmar'}
              </Typography>
            </Stack>
          </Stack>

          {confirmedSubtotal >= 20 ? (
            <Alert severity="success" sx={{ mb: 2, borderRadius: 2.5, fontSize: '0.82rem' }}>
              ¡Tu orden califica para envío gratis (compras desde $20 USD)!
            </Alert>
          ) : confirmedSubtotal > 0 ? (
            <Alert severity="info" sx={{ mb: 2, borderRadius: 2.5, fontSize: '0.82rem' }}>
              Agrega ${(20 - confirmedSubtotal).toFixed(2)} USD más para obtener envío gratis (a partir de $20 USD).
            </Alert>
          ) : null}

          {!hasStoreWhatsApp && (
            <Alert severity="info" sx={{ mb: 2, borderRadius: 2.5, fontSize: '0.82rem' }}>
              Aún no hay un número fijo de tienda configurado; al abrir el enlace podrás elegir el contacto de WhatsApp o configurar VITE_WHATSAPP_NUMBER en .env.
            </Alert>
          )}

          <Stack spacing={1.5}>
            <Button
              fullWidth
              component="a"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              size="large"
              startIcon={<WhatsAppIcon />}
              sx={{
                py: 1.6,
                fontSize: '1rem',
                fontWeight: 800,
                background: 'linear-gradient(135deg, #128C7E 0%, #25D366 100%)',
                boxShadow: '0 10px 24px -8px rgba(37, 211, 102, 0.55)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #075E54 0%, #128C7E 100%)',
                  boxShadow: '0 14px 28px -10px rgba(18, 140, 126, 0.65)',
                  transform: 'translateY(-1px)',
                },
              }}
            >
              Enviar ticket por WhatsApp
            </Button>

            <Button
              fullWidth
              variant="outlined"
              onClick={handleCopyTicket}
              startIcon={copied ? <VerifiedIcon color="success" /> : <ContentCopyIcon />}
              sx={{ py: 1.2, fontWeight: 700, borderRadius: 2.5 }}
            >
              {copied ? '¡Ticket copiado al portapapeles!' : 'Copiar texto del ticket'}
            </Button>
          </Stack>
        </Paper>
      </Box>

      {/* Perks inferiores */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={3}
        sx={{ justifyContent: 'space-around', mt: 6, pt: 4, borderTop: '1px solid rgba(11,27,61,0.06)' }}
      >
        {[
          { icon: <WhatsAppIcon />, title: 'Atención directa', desc: 'Confirmamos stock y pago al instante' },
          { icon: <LocalShippingIcon />, title: 'Envíos gratis desde $20', desc: 'Envío sin costo desde $20 USD o entregas personales' },
          { icon: <VerifiedIcon />, title: 'Equipos verificados', desc: 'Revisados antes de cada entrega' },
          { icon: <SupportAgentIcon />, title: 'Asesoría técnica', desc: 'Resolvemos dudas antes de pagar' },
        ].map((p) => (
          <Stack key={p.title} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Box sx={{ color: 'secondary.main', display: 'flex', '& svg': { fontSize: 28 } }}>
              {p.icon}
            </Box>
            <Box>
              <Typography variant="body2" color="primary.main" sx={{ fontWeight: 800 }}>
                {p.title}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {p.desc}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Stack>
    </Container>
  );
}
