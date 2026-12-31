import { useMemo, useState } from 'react';
import {
  Typography, Box, Button, Stack, IconButton, Container,
  Paper, Chip, Alert, Divider
} from '@mui/material';
import { Link } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import VerifiedIcon from '@mui/icons-material/Verified';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CurrencyExchangeRoundedIcon from '@mui/icons-material/CurrencyExchangeRounded';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import { useShop } from '../store/ShopContext';
import { formatBcvDate, formatBs, formatUsd, formatUsdAsBs } from '../lib/bcv';
import {
  buildOrderTicket,
  buildWhatsAppOrderUrl,
  FREE_SHIPPING_THRESHOLD,
  getFreeShippingStatus,
  getWhatsAppNumber,
} from '../lib/whatsapp';
import CourierLogos from '../components/CourierLogos';

function createOrderCode() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CL-${y}${m}${d}-${rand}`;
}

export default function Cart() {
  const { products, cart, cartTotals, bcvRate, bcvRefreshing, refreshBcvRate, updateCartQuantity, removeFromCart, clearCart } = useShop();
  const items = useMemo(
    () =>
      cart.flatMap((entry) => {
        const product = products.find((candidate) => candidate.id === entry.productId);
        return product ? [{ ...product, qty: entry.qty }] : [];
      }),
    [cart, products],
  );

  const [orderCode] = useState(createOrderCode);
  const [copied, setCopied] = useState(false);

  const totalItems = cartTotals.totalItems;
  const confirmedSubtotal = cartTotals.confirmedSubtotal;
  const confirmedSubtotalBs = cartTotals.confirmedSubtotalBs;
  const hasPendingPrices = cartTotals.hasPendingPrices;
  const hasStoreWhatsApp = Boolean(getWhatsAppNumber());
  const freeShipping = getFreeShippingStatus(confirmedSubtotal);
  const bcvRateValue = bcvRate?.valor ?? null;
  const bcvDateLabel = formatBcvDate(bcvRate?.actualizada ?? null);

  const ticketText = useMemo(
    () =>
      buildOrderTicket({
        orderCode,
        bcvRate: bcvRateValue,
        items: items.map((item) => ({
          name: item.name,
          qty: item.qty,
          price: item.price,
        })),
      }),
    [orderCode, bcvRateValue, items],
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
            Revisa tus productos, ajusta cantidades y envía tu pedido directo a nuestro WhatsApp sin llenar formularios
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

      {/* Layout principal: en móvil prioriza productos -> WhatsApp -> info; en desktop 2 columnas */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.15fr) minmax(0, 0.85fr)' },
          gridTemplateAreas: {
            xs: '"items" "ticket" "info"',
            lg: '"items ticket" "info ticket"',
          },
          gap: { xs: 3, lg: 3.5 },
          alignItems: 'flex-start',
        }}
      >
        <Stack spacing={2} sx={{ gridArea: 'items', minWidth: 0 }}>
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
                        : `${formatUsd(item.price * item.qty)} USD`}
                    </Typography>
                    {item.price != null && bcvRate && (
                      <Typography variant="caption" color="secondary.dark" sx={{ fontWeight: 700 }}>
                        ≈ {formatUsdAsBs(item.price * item.qty, bcvRate.valor)}
                      </Typography>
                    )}
                    {item.price != null && item.qty > 1 && (
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        ({formatUsd(item.price)} c/u)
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

          {/* Información de envíos, horarios y atención directa */}
          <Paper
            elevation={0}
            sx={{
              gridArea: 'info',
              minWidth: 0,
              p: { xs: 2.5, md: 3.5 },
              borderRadius: 4,
              border: '1px solid rgba(11,27,61,0.08)',
              bgcolor: '#fff',
            }}
          >
            <Typography variant="h5" color="primary.main" sx={{ fontWeight: 800, mb: 0.5 }}>
              Información de envíos y atención
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Al enviar tu orden por WhatsApp acordamos de inmediato método de pago, agencia de envío y despacho.
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 2,
              }}
            >
              <Box
                sx={{
                  p: 2.2,
                  borderRadius: 3,
                  bgcolor: '#F6F8FC',
                  border: '1px solid rgba(11,27,61,0.06)',
                }}
              >
                <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center', mb: 1 }}>
                  <LocalShippingIcon sx={{ color: 'secondary.main', fontSize: 22 }} />
                  <Typography variant="subtitle2" color="primary.main" sx={{ fontWeight: 800 }}>
                    Envíos nacionales diarios
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55, mb: 1.5 }}>
                  Hacemos envíos todos los días a nivel nacional y entregas personales acordadas en Mérida.
                </Typography>
                <CourierLogos size="sm" />
              </Box>

              <Box
                sx={{
                  p: 2.2,
                  borderRadius: 3,
                  bgcolor: '#F6F8FC',
                  border: '1px solid rgba(11,27,61,0.06)',
                }}
              >
                <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center', mb: 1 }}>
                  <AccessTimeRoundedIcon sx={{ color: 'secondary.main', fontSize: 22 }} />
                  <Typography variant="subtitle2" color="primary.main" sx={{ fontWeight: 800 }}>
                    Horario de atención
                  </Typography>
                </Stack>
                <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700, mb: 0.6 }}>
                  Lunes a Viernes · 8:00 a.m. a 5:00 p.m.
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                  Despachamos tus pedidos todos los días y te asesoramos por WhatsApp con disponibilidad y pago al instante.
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 2.5 }} />

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}
            >
              <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center' }}>
                <CurrencyExchangeRoundedIcon sx={{ color: 'secondary.main', fontSize: 22 }} />
                <Box>
                  <Typography variant="body2" color="primary.main" sx={{ fontWeight: 800 }}>
                    Precios siempre a tasa oficial BCV
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {bcvRate
                      ? `Calculado hoy a ${formatBs(bcvRate.valor)} / USD${bcvDateLabel ? ` (act. ${bcvDateLabel})` : ''}. Acordamos pago y envío directo por WhatsApp.`
                      : 'Conversión automática en bolívares a tasa BCV del día y coordinación rápida por WhatsApp.'}
                  </Typography>
                </Box>
              </Stack>

              <Chip
                icon={<LocalShippingIcon sx={{ fontSize: 16 }} />}
                label={`Envío gratis desde $${FREE_SHIPPING_THRESHOLD} USD`}
                sx={{
                  bgcolor: 'rgba(0,178,169,0.12)',
                  color: 'secondary.dark',
                  fontWeight: 800,
                  flexShrink: 0,
                  '& .MuiChip-icon': { color: 'secondary.main' },
                }}
              />
            </Stack>
          </Paper>

        {/* Columna derecha: Ticket de Compra + Enlace WhatsApp */}
        <Paper
          elevation={0}
          sx={{
            gridArea: 'ticket',
            minWidth: 0,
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
              {freeShipping.qualified ? (
                <Chip
                  label={`GRATIS (+$${FREE_SHIPPING_THRESHOLD})`}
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
                  Gratis desde ${FREE_SHIPPING_THRESHOLD} USD
                </Typography>
              )}
            </Stack>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Total en USD
              </Typography>
              <Typography variant="h5" color="primary.main" sx={{ fontWeight: 800 }}>
                {confirmedSubtotal > 0 && hasPendingPrices
                  ? `${formatUsd(confirmedSubtotal)} + cotizar`
                  : confirmedSubtotal > 0
                    ? `${formatUsd(confirmedSubtotal)} USD`
                    : 'Por confirmar'}
              </Typography>
            </Stack>

            <Box
              sx={{
                p: 1.5,
                borderRadius: 2.5,
                bgcolor: 'rgba(0, 178, 169, 0.08)',
                border: '1px solid rgba(0, 178, 169, 0.28)',
              }}
            >
              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}
              >
                <Box>
                  <Typography variant="subtitle2" color="primary.main" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                    Total a tasa BCV
                  </Typography>
                  <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', mt: 0.3 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                      {bcvRate
                        ? `1 USD = ${formatBs(bcvRate.valor)}${bcvDateLabel ? ` · ${bcvDateLabel}` : ''}`
                        : 'Consultando tasa BCV del día…'}
                    </Typography>
                    <IconButton
                      size="small"
                      aria-label="Actualizar tasa BCV"
                      onClick={() => { void refreshBcvRate(); }}
                      disabled={bcvRefreshing}
                      sx={{ p: 0.3, color: 'secondary.dark' }}
                    >
                      <SyncRoundedIcon
                        sx={{
                          fontSize: 15,
                          animation: bcvRefreshing ? 'spin 0.9s linear infinite' : 'none',
                          '@keyframes spin': { '100%': { transform: 'rotate(360deg)' } },
                        }}
                      />
                    </IconButton>
                  </Stack>
                </Box>

                <Typography
                  variant="h6"
                  color="secondary.dark"
                  sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}
                >
                  {confirmedSubtotalBs != null && confirmedSubtotal > 0
                    ? `${formatBs(confirmedSubtotalBs)}${hasPendingPrices ? ' + cotizar' : ''}`
                    : bcvRate
                      ? 'Por confirmar'
                      : 'Tasa BCV pendiente'}
                </Typography>
              </Stack>
            </Box>
          </Stack>

          {freeShipping.qualified ? (
            <Alert severity="success" sx={{ mb: 2, borderRadius: 2.5, fontSize: '0.82rem' }}>
              ¡Tu orden califica para envío gratis (compras desde ${FREE_SHIPPING_THRESHOLD} USD)!
            </Alert>
          ) : confirmedSubtotal > 0 ? (
            <Alert severity="info" sx={{ mb: 2, borderRadius: 2.5, fontSize: '0.82rem' }}>
              Agrega ${freeShipping.remaining.toFixed(2)} USD más para obtener envío gratis (a partir de ${FREE_SHIPPING_THRESHOLD} USD).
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
          { icon: <LocalShippingIcon />, title: 'Zoom · Tealca · MRW', desc: 'Envíos todos los días · Gratis desde $20' },
          { icon: <AccessTimeRoundedIcon />, title: 'Lun–Vie 8am–5pm', desc: 'Despachos diarios y coordinación rápida' },
          { icon: <VerifiedIcon />, title: 'Equipos verificados', desc: 'Revisados antes de cada entrega' },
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
