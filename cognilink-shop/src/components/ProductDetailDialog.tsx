import {
  Dialog,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Chip,
  Button,
  IconButton,
  Stack,
  Divider,
} from '@mui/material';
import { Link } from 'react-router-dom';
import CloseIcon from '@mui/icons-material/Close';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import StarIcon from '@mui/icons-material/Star';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useShop } from '../store/ShopContext';
import type { Product } from '../store/ShopContext';

interface Props {
  product: Product | null;
  onClose: () => void;
}

export default function ProductDetailDialog({ product, onClose }: Props) {
  const { addToCart, toggleFavorite, favorites, cart } = useShop();

  if (!product) return null;

  const isFav = favorites.includes(product.id);
  const outOfStock = product.stock != null && product.stock <= 0;
  const inCartQty = cart.find((entry) => entry.productId === product.id)?.qty ?? 0;

  return (
    <Dialog
      open={Boolean(product)}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 4,
            overflow: 'hidden',
            border: '1px solid rgba(11,27,61,0.08)',
          },
        },
      }}
    >
      <IconButton
        aria-label="Cerrar detalle"
        onClick={onClose}
        sx={{
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 2,
          bgcolor: 'rgba(255,255,255,0.9)',
          '&:hover': { bgcolor: '#fff' },
        }}
      >
        <CloseIcon />
      </IconButton>

      <DialogContent sx={{ p: { xs: 2.5, md: 4 } }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1.15fr' },
            gap: { xs: 3, md: 4 },
            alignItems: 'center',
          }}
        >
          <Box
            sx={{
              bgcolor: '#fff',
              borderRadius: 3,
              border: '1px solid rgba(11,27,61,0.08)',
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              aspectRatio: '1 / 1',
            }}
          >
            <Box
              component="img"
              src={product.image}
              alt={product.name}
              sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </Box>

          <Box>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 1.5 }}
            >
              <Chip
                label={product.category}
                size="small"
                sx={{
                  bgcolor: 'rgba(0,178,169,0.12)',
                  color: 'secondary.dark',
                  fontWeight: 800,
                }}
              />
              {product.brand && (
                <Chip
                  label={product.brand}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 700, borderColor: 'rgba(11,27,61,0.16)' }}
                />
              )}
              {product.rating > 0 && (
                <Stack direction="row" spacing={0.4} sx={{ alignItems: 'center', ml: 'auto' }}>
                  <StarIcon sx={{ fontSize: 16, color: '#FFB400' }} />
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
                    {product.rating} ({product.reviews})
                  </Typography>
                </Stack>
              )}
            </Stack>

            <Typography variant="h5" color="primary.main" sx={{ fontWeight: 800, lineHeight: 1.25, mb: 2 }}>
              {product.name}
            </Typography>

            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'baseline', mb: 2 }}>
              <Typography variant="h4" color="primary.main" sx={{ fontWeight: 800 }}>
                {product.price == null
                  ? 'Precio por confirmar'
                  : `$${product.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`}
              </Typography>
              {product.oldPrice != null && product.price != null && (
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ textDecoration: 'line-through', fontWeight: 600 }}
                >
                  ${product.oldPrice.toLocaleString('en-US')}
                </Typography>
              )}
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ lineHeight: 1.7, mb: 2.5 }}
            >
              {product.description || 'Producto disponible en Cognilink.'}
            </Typography>

            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              {product.stock == null
                ? 'Disponibilidad confirmada al enviar la orden por WhatsApp.'
                : product.stock > 0
                  ? `${product.stock} unidades disponibles`
                  : 'Actualmente agotado'}
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: { xs: 2.5, md: 4 }, pb: 3, pt: 0, gap: 1.5, flexWrap: 'wrap' }}>
        <Button
          variant="outlined"
          startIcon={isFav ? <FavoriteIcon sx={{ color: '#FF3B5C' }} /> : <FavoriteBorderIcon />}
          onClick={() => toggleFavorite(product.id)}
          sx={{ borderRadius: 2.5, fontWeight: 700 }}
        >
          {isFav ? 'En favoritos' : 'Favoritos'}
        </Button>
        {cart.length > 0 && (
          <Button
            variant="outlined"
            color="secondary"
            component={Link}
            to="/carrito"
            onClick={onClose}
            startIcon={<WhatsAppIcon />}
            sx={{ borderRadius: 2.5, fontWeight: 700 }}
          >
            Ver orden ({cart.reduce((s, e) => s + e.qty, 0)})
          </Button>
        )}
        <Button
          variant="contained"
          color="secondary"
          startIcon={<AddShoppingCartIcon />}
          disabled={outOfStock}
          onClick={() => addToCart(product.id)}
          sx={{ borderRadius: 2.5, fontWeight: 800, px: 3 }}
        >
          {outOfStock
            ? 'Agotado'
            : inCartQty > 0
              ? `Agregar otro (${inCartQty} en orden)`
              : 'Agregar a la orden'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
