import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  LinearProgress,
  Paper,
  Slide,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import type { SlideProps } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import CloseIcon from '@mui/icons-material/Close';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useShop } from '../store/ShopContext';
import { formatBs, formatUsd } from '../lib/bcv';

function SlideUpTransition(props: SlideProps) {
  return <Slide {...props} direction="up" />;
}

export default function CartFeedbackToast() {
  const { cartNotice, cartTotals, bcvRate, dismissCartNotice } = useShop();
  const { pathname } = useLocation();
  const [paused, setPaused] = useState(false);

  const isOnCartPage = pathname === '/carrito';
  const isOpen = Boolean(cartNotice?.open) && !isOnCartPage;

  useEffect(() => {
    if (isOnCartPage && cartNotice?.open) {
      dismissCartNotice();
    }
  }, [isOnCartPage, cartNotice?.open, dismissCartNotice]);

  useEffect(() => {
    if (!isOpen || paused) return;
    const timer = window.setTimeout(() => {
      dismissCartNotice();
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [cartNotice?.eventId, isOpen, paused, dismissCartNotice]);

  const handleDismiss = () => {
    setPaused(false);
    dismissCartNotice();
  };

  const handleSnackbarClose = (_event: unknown, reason?: string) => {
    if (reason === 'clickaway') return;
    handleDismiss();
  };

  const isAdded = cartNotice?.kind === 'added';
  const statusTitle = !cartNotice
    ? ''
    : cartNotice.kind === 'added'
      ? '¡Agregado al carrito!'
      : cartNotice.kind === 'stock_limit'
        ? `Máximo disponible en orden (${cartNotice.product.stock})`
        : 'Producto agotado';

  const itemSummary = !cartNotice
    ? ''
    : cartNotice.kind === 'out_of_stock'
      ? 'Sin disponibilidad en este momento'
      : cartNotice.product.price != null
        ? `${cartNotice.itemQty} ${cartNotice.itemQty === 1 ? 'ud.' : 'uds.'} en orden · ${formatUsd(cartNotice.product.price * cartNotice.itemQty)} USD`
        : `${cartNotice.itemQty} ${cartNotice.itemQty === 1 ? 'ud.' : 'uds.'} en orden · Precio por confirmar`;

  const subtotalText = cartTotals.confirmedSubtotal > 0 && cartTotals.hasPendingPrices
    ? `${formatUsd(cartTotals.confirmedSubtotal)} + cotizar`
    : cartTotals.confirmedSubtotal > 0
      ? `${formatUsd(cartTotals.confirmedSubtotal)} USD`
      : 'Por confirmar';

  return (
    <Snackbar
      open={isOpen}
      onClose={handleSnackbarClose}
      autoHideDuration={null}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      slots={{ transition: SlideUpTransition }}
      sx={{
        bottom: { xs: 12, sm: 24 },
        zIndex: (theme) => theme.zIndex.snackbar,
      }}
    >
      <Paper
        role="status"
        aria-live="polite"
        elevation={0}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        sx={{
          width: { xs: 'calc(100vw - 24px)', sm: 460 },
          maxWidth: '100%',
          borderRadius: 3.5,
          overflow: 'hidden',
          bgcolor: '#FFFFFF',
          border: isAdded
            ? '1.5px solid rgba(0, 178, 169, 0.42)'
            : '1.5px solid rgba(217, 119, 6, 0.45)',
          boxShadow: '0 22px 54px -14px rgba(11, 27, 61, 0.34), 0 8px 20px -8px rgba(0, 178, 169, 0.22)',
        }}
      >
        <Box
          sx={{
            height: 3,
            background: isAdded
              ? 'linear-gradient(90deg, #0B1B3D 0%, #00B2A9 55%, #2DD4CB 100%)'
              : 'linear-gradient(90deg, #B45309 0%, #F59E0B 100%)',
          }}
        />

        {cartNotice && (
          <Box sx={{ p: { xs: 1.6, sm: 2 } }}>
            {/* Encabezado: miniatura + producto + botón cerrar */}
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  bgcolor: '#fff',
                  border: '1px solid rgba(11, 27, 61, 0.08)',
                  p: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Box
                  component="img"
                  src={cartNotice.product.image}
                  alt={cartNotice.product.name}
                  sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </Box>

              <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                <Stack direction="row" spacing={0.6} sx={{ alignItems: 'center', mb: 0.2 }}>
                  {isAdded ? (
                    <CheckCircleRoundedIcon sx={{ fontSize: 16, color: 'secondary.main', flexShrink: 0 }} />
                  ) : (
                    <WarningAmberRoundedIcon sx={{ fontSize: 16, color: '#D97706', flexShrink: 0 }} />
                  )}
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 800,
                      color: isAdded ? 'secondary.dark' : '#B45309',
                      letterSpacing: '0.01em',
                    }}
                  >
                    {statusTitle}
                  </Typography>
                </Stack>

                <Typography
                  variant="subtitle2"
                  noWrap
                  title={cartNotice.product.name}
                  sx={{ fontWeight: 800, color: 'primary.main', lineHeight: 1.25 }}
                >
                  {cartNotice.product.name}
                </Typography>

                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                  {itemSummary}
                </Typography>
              </Box>

              <IconButton
                size="small"
                aria-label="Cerrar aviso"
                onClick={handleDismiss}
                sx={{
                  alignSelf: 'flex-start',
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main', bgcolor: 'rgba(11, 27, 61, 0.06)' },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Stack>

            {/* Progreso guiado de la orden y envío gratis */}
            {cartTotals.totalItems > 0 && (
              <Box
                sx={{
                  mt: 1.4,
                  p: 1.2,
                  borderRadius: 2.5,
                  bgcolor: '#F6F8FC',
                  border: '1px solid rgba(11, 27, 61, 0.06)',
                }}
              >
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 1, mb: 0.7, flexWrap: 'wrap' }}
                >
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                    Tu orden: {cartTotals.totalItems} {cartTotals.totalItems === 1 ? 'artículo' : 'artículos'}
                  </Typography>
                  <Stack direction="row" spacing={0.8} sx={{ alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <Typography variant="caption" color="primary.main" sx={{ fontWeight: 800 }}>
                      Subtotal: {subtotalText}
                    </Typography>
                    {cartTotals.confirmedSubtotalBs != null && cartTotals.confirmedSubtotal > 0 && bcvRate && (
                      <Typography variant="caption" color="secondary.dark" sx={{ fontWeight: 800 }}>
                        ({formatBs(cartTotals.confirmedSubtotalBs)} BCV)
                      </Typography>
                    )}
                  </Stack>
                </Stack>

                <LinearProgress
                  variant="determinate"
                  value={cartTotals.freeShipping.progress}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    bgcolor: 'rgba(11, 27, 61, 0.10)',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 3,
                      bgcolor: cartTotals.freeShipping.qualified ? '#00B2A9' : '#1E3A6F',
                      transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                    },
                  }}
                />

                <Stack direction="row" spacing={0.7} sx={{ alignItems: 'center', mt: 0.75 }}>
                  <LocalShippingIcon
                    sx={{
                      fontSize: 15,
                      color: cartTotals.freeShipping.qualified ? 'secondary.main' : 'text.secondary',
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      color: cartTotals.freeShipping.qualified ? 'secondary.dark' : 'text.secondary',
                    }}
                  >
                    {cartTotals.freeShipping.qualified
                      ? `¡Ya tienes envío gratis incluido! (desde $${cartTotals.freeShipping.threshold} USD)`
                      : `Agrega ${formatUsd(cartTotals.freeShipping.remaining)} USD más para envío gratis (desde $${cartTotals.freeShipping.threshold})`}
                  </Typography>
                </Stack>
              </Box>
            )}

            {/* Botones guiados del siguiente paso */}
            <Stack direction="row" spacing={1} sx={{ mt: 1.4, alignItems: 'center' }}>
              <Button
                variant="outlined"
                size="small"
                fullWidth={cartTotals.totalItems === 0}
                onClick={handleDismiss}
                sx={{
                  px: 1.6,
                  py: 0.9,
                  borderRadius: 2,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  borderColor: 'rgba(11, 27, 61, 0.18)',
                }}
              >
                Seguir viendo
              </Button>
              {cartTotals.totalItems > 0 && (
                <Button
                  fullWidth
                  variant="contained"
                  color="secondary"
                  size="small"
                  component={Link}
                  to="/carrito"
                  onClick={handleDismiss}
                  startIcon={<ShoppingBagOutlinedIcon sx={{ fontSize: 17 }} />}
                  endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    px: 1.8,
                    py: 0.95,
                    borderRadius: 2,
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Ir a mi orden ({cartTotals.totalItems})
                </Button>
              )}
            </Stack>
          </Box>
        )}
      </Paper>
    </Snackbar>
  );
}
