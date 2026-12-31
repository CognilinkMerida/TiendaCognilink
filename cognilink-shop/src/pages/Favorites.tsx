import {
  Typography, Box, Button, Card, CardContent, CardMedia, CardActions,
  Chip, IconButton, Stack, Container, Paper, Tooltip
} from '@mui/material';
import { Link } from 'react-router-dom';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarIcon from '@mui/icons-material/Star';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import LockIcon from '@mui/icons-material/Lock';
import VerifiedIcon from '@mui/icons-material/Verified';
import { useShop } from '../store/ShopContext';
import type { Product } from '../store/ShopContext';


export default function Favorites() {
  const { products, favorites: favoriteIds, toggleFavorite, clearFavorites, addToCart, cart } = useShop();
  const favorites: Product[] = favoriteIds.flatMap((id) => {
    const product = products.find((candidate) => candidate.id === id);
    return product ? [product] : [];
  });
  const removeFavorite = toggleFavorite;
  const clearAll = clearFavorites;

  const totalValue = favorites.some((product) => product.price == null)
    ? null
    : favorites.reduce((sum, product) => sum + (product.price ?? 0), 0);

  /* ═══════════════ EMPTY STATE ═══════════════ */
  if (favorites.length === 0) {
    return (
      <Container maxWidth="lg" disableGutters>
        <Box sx={{ textAlign: 'center', mb: 5 }}>
          <Typography
            variant="h3"
            color="primary.main"
            sx={{ fontWeight: 800, fontSize: { xs: '2rem', md: '2.8rem' }, mb: 1, letterSpacing: '-0.02em' }}
          >
            Tus favoritos
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: '1.05rem' }}>
            Guarda los productos que te gustaría comprar más tarde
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
            background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(255,59,92,0.03) 100%)',
            border: '1px solid rgba(11,27,61,0.08)',
            boxShadow:
              '0 10px 24px -12px rgba(11,27,61,0.15), ' +
              '0 2px 6px -2px rgba(11,27,61,0.06)',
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
              background: 'radial-gradient(circle, rgba(255,59,92,0.14) 0%, transparent 70%)',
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
                'linear-gradient(135deg, rgba(11,27,61,0.05) 0%, rgba(255,59,92,0.14) 100%)',
              border: '1px solid rgba(255,59,92,0.18)',
            }}
          >
            <FavoriteBorderIcon sx={{ fontSize: 56, color: '#FF3B5C' }} />
          </Box>

          <Typography variant="h5" color="primary.main" gutterBottom sx={{ fontWeight: 800 }}>
            Aún no tienes favoritos
          </Typography>
          <Typography
            color="text.secondary"
            sx={{ mb: 4, maxWidth: 460, mx: 'auto', fontSize: '1rem', lineHeight: 1.6 }}
          >
            Toca el corazón en cualquier producto del catálogo para guardarlo aquí y no
            perderlo de vista.
          </Typography>

          <Stack direction="row" spacing={2} sx={{ justifyContent: 'center', flexWrap: 'wrap', gap: 2 }}>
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

  /* ═══════════════ LISTA CON ITEMS ═══════════════ */
  return (
    <Container maxWidth="xl" disableGutters>
      {/* Header */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', mb: 4 }}>
        <Box>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 0.5 }}>
            <Typography
              variant="h3"
              color="primary.main"
              sx={{ fontWeight: 800, fontSize: { xs: '2rem', md: '2.6rem' }, letterSpacing: '-0.02em' }}
            >
              Tus favoritos
            </Typography>
            <Chip
              label={`${favorites.length} ${favorites.length === 1 ? 'producto' : 'productos'}`}
              size="small"
              sx={{
                bgcolor: 'rgba(255,59,92,0.12)',
                color: '#FF3B5C',
                fontWeight: 800,
              }}
            />
          </Stack>
          <Typography color="text.secondary">
            Guarda y compara antes de decidir tu próxima compra
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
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
            Seguir comprando
          </Button>
          <Button
            onClick={clearAll}
            startIcon={<DeleteIcon />}
            sx={{
              color: 'text.secondary',
              fontWeight: 700,
              '&:hover': { color: '#FF3B5C', bgcolor: 'rgba(255,59,92,0.06)' },
            }}
          >
            Vaciar lista
          </Button>
        </Stack>
      </Stack>

      {/* Banner resumen */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          mb: 4,
          borderRadius: 4,
          background: 'linear-gradient(135deg, #0B1B3D 0%, #1E3A6F 100%)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: '-50%',
            right: '-10%',
            width: 300,
            height: 300,
            background: 'radial-gradient(circle, rgba(0,178,169,0.35) 0%, transparent 70%)',
            filter: 'blur(40px)',
            pointerEvents: 'none',
          }}
        />

        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', position: 'relative' }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 46,
              height: 46,
              borderRadius: '50%',
              bgcolor: 'rgba(0,178,169,0.15)',
              border: '1px solid rgba(0,178,169,0.35)',
            }}
          >
            <AutoAwesomeIcon sx={{ color: '#2DD4CB', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.2 }}>
              Valor total de tu lista
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>
              Suma de los productos que has guardado
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ textAlign: 'right', position: 'relative' }}>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#2DD4CB', lineHeight: 1 }}>
            {totalValue == null ? 'Por confirmar' : `$${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          </Typography>
        </Box>
      </Paper>

      {/* Grid de favoritos */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
            xl: 'repeat(4, minmax(0, 1fr))',
          },
          gap: { xs: 2, md: 3 },
          pt: 1,
          pb: 1,
        }}
      >
        {favorites.map((product) => (
          <Card
            key={product.id}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              bgcolor: '#FFFFFF',
              border: '1px solid rgba(11,27,61,0.10)',
              boxShadow:
                '0 10px 24px -12px rgba(11,27,61,0.18), ' +
                '0 4px 10px -4px rgba(11,27,61,0.08), ' +
                '0 1px 2px rgba(11,27,61,0.06)',
              transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow:
                  '0 32px 60px -22px rgba(11,27,61,0.32), ' +
                  '0 10px 24px -8px rgba(255,59,92,0.18)',
                borderColor: 'rgba(255,59,92,0.35)',
                '& .product-image': { transform: 'scale(1.08)' },
                '& .remove-btn': { opacity: 1, transform: 'translateX(0)' },
              },
            }}
          >
            {/* Imagen */}
            <Box sx={{ position: 'relative', overflow: 'hidden' }}>
              {product.badge && (
                <Chip
                  label={product.badge}
                  size="small"
                  sx={{
                    position: 'absolute',
                    top: 12,
                    left: 12,
                    zIndex: 2,
                    bgcolor: product.badge.startsWith('-') ? '#FF3B5C' : '#0B1B3D',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '0.68rem',
                    letterSpacing: '0.05em',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                  }}
                />
              )}

              {product.stock === 0 && (
                <Chip
                  label="AGOTADO"
                  size="small"
                  sx={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    zIndex: 2,
                    bgcolor: 'rgba(11,27,61,0.85)',
                    backdropFilter: 'blur(6px)',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '0.65rem',
                    letterSpacing: '0.06em',
                  }}
                />
              )}

              {/* Botón quitar de favoritos */}
              <Tooltip title="Quitar de favoritos" arrow>
                <IconButton
                  className="remove-btn"
                  size="small"
                  onClick={() => removeFavorite(product.id)}
                  sx={{
                    position: 'absolute',
                    bottom: 12,
                    right: 12,
                    zIndex: 2,
                    bgcolor: '#fff',
                    color: '#FF3B5C',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    opacity: 0,
                    transform: 'translateX(8px)',
                    transition: 'all 0.3s ease',
                    '&:hover': { bgcolor: '#FF3B5C', color: '#fff' },
                  }}
                >
                  <FavoriteIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>

              <CardMedia
                className="product-image"
                component="img"
                height="220"
                image={product.image}
                alt={product.name}
                sx={{
                  objectFit: 'contain',
                  bgcolor: '#fff',
                  p: 1.5,
                  transition: 'transform 0.5s ease',
                  filter: product.stock === 0 ? 'grayscale(0.6)' : 'none',
                }}
              />
            </Box>

            {/* Contenido */}
            <CardContent sx={{ pb: 1.5, flexGrow: 1, pt: 2.5 }}>
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    fontSize: '0.7rem',
                  }}
                >
                  {product.category.toUpperCase()}
                </Typography>
                <Stack direction="row" spacing={0.3} sx={{ alignItems: 'center' }}>
                  <StarIcon sx={{ fontSize: 14, color: '#FFB400' }} />
                  <Typography
                    sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary' }}
                  >
                    {product.rating}
                  </Typography>
                </Stack>
              </Stack>

              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  color: 'primary.main',
                  lineHeight: 1.3,
                  mb: 1.5,
                  minHeight: '2.6em',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {product.name}
              </Typography>

              <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline' }}>
                <Typography
                  variant="h6"
                  color="primary.main"
                  sx={{ fontWeight: 800, fontSize: '1.25rem' }}
                >
                  {product.price == null ? 'Precio por confirmar' : `$${product.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </Typography>
                {product.price != null && <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'secondary.main' }}>USD</Typography>}
              </Stack>
            </CardContent>

            {/* Acciones */}
            <CardActions sx={{ p: 2, pt: 0, gap: 1 }}>
              <Button
                fullWidth
                variant="contained"
                color="secondary"
                size="small"
                startIcon={<AddShoppingCartIcon sx={{ fontSize: 18 }} />}
                disabled={product.stock != null && product.stock <= 0}
                onClick={() => addToCart(product.id)}
                sx={{ py: 1.1, fontWeight: 800, borderRadius: 2, fontSize: '0.85rem' }}
              >
                {(() => {
                  if (product.stock != null && product.stock <= 0) return 'Agotado';
                  const qty = cart.find((e) => e.productId === product.id)?.qty ?? 0;
                  return qty > 0 ? `En orden (${qty})` : 'Agregar';
                })()}
              </Button>
              <Tooltip title="Quitar" arrow>
                <IconButton
                  size="small"
                  onClick={() => removeFavorite(product.id)}
                  sx={{
                    border: '1px solid rgba(11,27,61,0.10)',
                    color: 'text.secondary',
                    '&:hover': {
                      color: '#FF3B5C',
                      bgcolor: 'rgba(255,59,92,0.06)',
                      borderColor: 'rgba(255,59,92,0.3)',
                    },
                  }}
                >
                  <DeleteIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
            </CardActions>
          </Card>
        ))}
      </Box>

      {/* Perks inferiores */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ justifyContent: 'space-around', mt: 6, pt: 4, borderTop: '1px solid rgba(11,27,61,0.08)' }}>
        {[
          { icon: <LocalShippingIcon />, title: 'Envío gratis', desc: 'En compras desde $20 USD' },
          { icon: <VerifiedIcon />, title: 'Soporte 24/7', desc: 'Asesoría técnica cuando la necesites' },
          { icon: <LockIcon />, title: 'Pago seguro', desc: 'Encriptación SSL' },
        ].map((p) => (
          <Stack key={p.title} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Box sx={{ color: 'secondary.main', display: 'flex', '& svg': { fontSize: 26 } }}>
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
