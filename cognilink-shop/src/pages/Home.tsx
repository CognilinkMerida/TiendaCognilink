import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Typography, Box, Button, Paper, Card, CardContent, CardMedia,
  CardActions, Chip, IconButton, Stack, Container
} from '@mui/material';
import { Link } from 'react-router-dom';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import VerifiedIcon from '@mui/icons-material/Verified';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import NewReleasesIcon from '@mui/icons-material/NewReleases';
import HistoryIcon from '@mui/icons-material/History';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useShop } from '../store/ShopContext';
import type { Product } from '../store/ShopContext';
import { formatBs, formatUsd, formatUsdAsBs } from '../lib/bcv';
import ProductDetailDialog from '../components/ProductDetailDialog';
import AddToCartButton from '../components/AddToCartButton';
import CourierLogos from '../components/CourierLogos';

const HERO_BADGES = ['Precios a tasa BCV', 'Envío gratis desde $20', 'Zoom · Tealca · MRW'];

/* ═══════════════════ HERO ═══════════════════ */
const HeroCarousel = ({
  products,
  onSelectProduct,
}: {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}) => {
  const { bcvRate } = useShop();
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollingTargetRef = useRef<number | null>(null);
  const scrollReleaseTimerRef = useRef<number | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    return () => {
      if (scrollReleaseTimerRef.current !== null) {
        window.clearTimeout(scrollReleaseTimerRef.current);
      }
    };
  }, []);

  if (products.length === 0) {
    return (
      <Paper sx={{ p: { xs: 4, md: 8 }, mb: { xs: 6, md: 10 }, textAlign: 'center', borderRadius: { xs: 3, md: 5 } }}>
        <Typography variant="overline" color="secondary.main" sx={{ fontWeight: 800, letterSpacing: '0.12em' }}>COGNILINK</Typography>
        <Typography variant="h2" color="primary.main" sx={{ mt: 1, mb: 2, fontSize: { xs: '2rem', md: '3.5rem' } }}>
          Tecnología para tu próximo gran proyecto
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>Estamos preparando nuestro catálogo. Muy pronto encontrarás aquí productos seleccionados.</Typography>
        <Button variant="contained" color="secondary" component={Link} to="/productos">Explorar catálogo</Button>
      </Paper>
    );
  }

  const scrollTo = (idx: number) => {
    if (!scrollRef.current) return;
    const i = (idx + products.length) % products.length;
    scrollingTargetRef.current = i;
    if (scrollReleaseTimerRef.current !== null) {
      window.clearTimeout(scrollReleaseTimerRef.current);
    }
    scrollReleaseTimerRef.current = window.setTimeout(() => {
      scrollingTargetRef.current = null;
      scrollReleaseTimerRef.current = null;
    }, 550);
    scrollRef.current.scrollTo({ left: i * scrollRef.current.clientWidth, behavior: 'smooth' });
    setActive(i);
  };

  const handleScroll = () => {
    if (!scrollRef.current || scrollRef.current.clientWidth === 0) return;
    const nearest = Math.round(scrollRef.current.scrollLeft / scrollRef.current.clientWidth);
    if (scrollingTargetRef.current !== null) {
      const targetLeft = scrollingTargetRef.current * scrollRef.current.clientWidth;
      if (Math.abs(scrollRef.current.scrollLeft - targetLeft) <= 2) {
        scrollingTargetRef.current = null;
      } else {
        return;
      }
    }
    setActive(nearest);
  };

  return (
    <Box sx={{
      position: 'relative', mb: { xs: 6, md: 10 }, borderRadius: { xs: 3, md: 5 }, overflow: 'hidden',
      boxShadow: '0 30px 80px -30px rgba(11,27,61,0.5), 0 10px 30px -12px rgba(11,27,61,0.25)',
      background: 'linear-gradient(125deg, #050D1F 0%, #0B1B3D 58%, #102B5C 100%)',
      border: '1px solid rgba(255,255,255,0.08)',
    }}>
      {products.length > 1 && (
        <>
          <IconButton
            aria-label="Producto anterior"
            onClick={() => scrollTo(active - 1)}
            sx={{
              position: 'absolute',
              left: { xs: 8, md: 16 },
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 6,
              bgcolor: 'rgba(255,255,255,0.12)',
              backdropFilter: 'blur(8px)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.18)',
              '&:hover': { bgcolor: 'secondary.main', borderColor: 'secondary.main' },
            }}
          >
            <ArrowBackIosNewIcon fontSize="small" />
          </IconButton>
          <IconButton
            aria-label="Siguiente producto"
            onClick={() => scrollTo(active + 1)}
            sx={{
              position: 'absolute',
              right: { xs: 8, md: 16 },
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 6,
              bgcolor: 'rgba(255,255,255,0.12)',
              backdropFilter: 'blur(8px)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.18)',
              '&:hover': { bgcolor: 'secondary.main', borderColor: 'secondary.main' },
            }}
          >
            <ArrowForwardIosIcon fontSize="small" />
          </IconButton>
        </>
      )}

      <Box
        ref={scrollRef}
        onScroll={handleScroll}
        sx={{
          display: 'flex',
          overflowX: 'hidden',
          overflowY: 'hidden',
          scrollSnapType: 'x mandatory',
          '&::-webkit-scrollbar': { display: 'none' },
          scrollbarWidth: 'none',
          touchAction: 'pan-y',
        }}
      >
        {products.map((p) => (
          <Box key={p.id} sx={{
            flex: '0 0 100%',
            minWidth: '100%',
            scrollSnapAlign: 'start',
            position: 'relative',
            minHeight: { xs: 540, md: 540 },
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.15fr 0.85fr' },
            alignItems: 'center',
            gap: { xs: 3, md: 5 },
            px: { xs: 4, sm: 7, md: 10 },
            pt: { xs: 4, md: 6 },
            pb: { xs: 9, md: 9 },
          }}>
            <Box sx={{ position: 'relative', zIndex: 2 }}>
              <Chip
                icon={<AutoAwesomeIcon sx={{ fontSize: 16 }} />}
                label={p.badge ?? 'DESTACADO'}
                size="small"
                sx={{
                  width: 'fit-content', mb: 2.5,
                  bgcolor: 'rgba(0,178,169,0.15)', color: '#2DD4CB',
                  border: '1px solid rgba(0,178,169,0.4)',
                  fontWeight: 800, letterSpacing: '0.08em', fontSize: '0.7rem',
                  '& .MuiChip-icon': { color: '#2DD4CB' },
                }}
              />
              <Typography variant="h1" sx={{
                color: '#fff',
                fontSize: { xs: '1.9rem', sm: '2.5rem', md: '3.1rem' },
                maxWidth: 640, lineHeight: 1.08, mb: 2,
              }}>
                {p.name}
              </Typography>
              <Typography sx={{
                color: 'rgba(255,255,255,0.76)', mb: 3.5, maxWidth: 520,
                fontSize: { xs: '0.92rem', md: '1.05rem' }, lineHeight: 1.6,
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}>
                {p.description}
              </Typography>
              <Stack
                direction="row"
                spacing={3}
                sx={{ alignItems: 'center', mb: 3.5, flexWrap: 'wrap' }}
              >
                <Box>
                  <Typography sx={{ color: '#2DD4CB', fontWeight: 800, fontSize: { xs: '1.35rem', md: '1.75rem' }, lineHeight: 1.15 }}>
                    {p.price == null ? 'Consultar precio' : `${formatUsd(p.price)} USD`}
                  </Typography>
                  {p.price != null && bcvRate && (
                    <Typography sx={{ color: 'rgba(255,255,255,0.78)', fontSize: '0.82rem', fontWeight: 700, mt: 0.3 }}>
                      ≈ {formatUsdAsBs(p.price, bcvRate.valor)} a tasa BCV ({formatBs(bcvRate.valor)})
                    </Typography>
                  )}
                </Box>
                <Stack direction="row" spacing={1.5} sx={{ display: { xs: 'none', sm: 'flex' } }}>
                  {HERO_BADGES.map((b) => (
                    <Typography key={b} sx={{ color: 'rgba(255,255,255,0.58)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.03em' }}>
                      • {b}
                    </Typography>
                  ))}
                </Stack>
              </Stack>
              <Stack
                direction="row"
                sx={{ gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}
              >
                <Button
                  variant="contained" color="secondary" size="large"
                  component={Link} to="/productos"
                  endIcon={<ArrowForwardIcon />}
                  sx={{ px: 3, py: 1.35, fontSize: '0.95rem', fontWeight: 800, whiteSpace: 'nowrap' }}
                >
                  Explorar catálogo
                </Button>
                <Button
                  variant="outlined" size="large"
                  onClick={() => onSelectProduct(p)}
                  sx={{
                    px: 3, py: 1.35, fontSize: '0.95rem', fontWeight: 700, whiteSpace: 'nowrap',
                    color: '#fff', borderColor: 'rgba(255,255,255,0.3)',
                    '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' },
                  }}
                >
                  Ver ficha técnica
                </Button>
              </Stack>
            </Box>

            <Box
              onClick={() => onSelectProduct(p)}
              sx={{
                bgcolor: '#FFFFFF',
                borderRadius: 4,
                p: { xs: 2, md: 3 },
                width: '100%',
                maxWidth: { xs: 340, md: 410 },
                mx: 'auto',
                aspectRatio: '1 / 1',
                maxHeight: { xs: 260, sm: 320, md: 380 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 24px 60px -18px rgba(0,0,0,0.45)',
                border: '1px solid rgba(255,255,255,0.2)',
                cursor: 'pointer',
                transition: 'transform 0.3s ease',
                '&:hover': { transform: 'scale(1.02)' },
              }}
            >
              <Box
                component="img"
                src={p.image}
                alt={p.name}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}
              />
            </Box>
          </Box>
        ))}
      </Box>

      <Stack direction="row" spacing={1.5} sx={{
        position: 'absolute', bottom: { xs: 16, md: 24 }, left: '50%', transform: 'translateX(-50%)',
        zIndex: 5, bgcolor: 'rgba(5,13,31,0.55)', backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, px: 1.2, py: 0.6,
        alignItems: 'center',
      }}>
        <IconButton size="small" aria-label="Anterior" onClick={() => scrollTo(active - 1)}
          sx={{ color: 'rgba(255,255,255,0.7)', p: 0.5, '&:hover': { color: '#2DD4CB', bgcolor: 'transparent' } }}>
          <ArrowBackIosNewIcon sx={{ fontSize: 12 }} />
        </IconButton>

        {products.map((_, i) => (
          <Box key={i} onClick={() => scrollTo(i)} sx={{
            width: active === i ? 26 : 8, height: 8, borderRadius: 4,
            bgcolor: active === i ? '#2DD4CB' : 'rgba(255,255,255,0.4)',
            cursor: 'pointer', transition: 'all 0.3s ease',
            '&:hover': { bgcolor: active === i ? '#2DD4CB' : 'rgba(255,255,255,0.7)' },
          }} />
        ))}

        <IconButton size="small" aria-label="Siguiente" onClick={() => scrollTo(active + 1)}
          sx={{ color: 'rgba(255,255,255,0.7)', p: 0.5, '&:hover': { color: '#2DD4CB', bgcolor: 'transparent' } }}>
          <ArrowForwardIosIcon sx={{ fontSize: 12 }} />
        </IconButton>
      </Stack>
    </Box>
  );
};

/* ═══════════════════ PRODUCT GRID ═══════════════════ */
const ProductGrid = ({
  title,
  icon,
  products,
  color = 'primary.main',
  onSelectProduct,
}: {
  title: string;
  icon: ReactNode;
  products: Product[];
  color?: string;
  onSelectProduct: (product: Product) => void;
}) => {
  const { toggleFavorite, favorites, bcvRate } = useShop();
  if (products.length === 0) return null;
  return (
    <Box sx={{ mt: { xs: 6, md: 9 }, mb: 2 }}>
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'flex-end', mb: 3 }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          {icon}
          <Typography variant="h4" color={color} sx={{ fontWeight: 'bold', fontSize: { xs: '1.5rem', md: '2rem' } }}>
            {title}
          </Typography>
        </Stack>
        <Button
          endIcon={<ArrowForwardIcon fontSize="small" />}
          component={Link}
          to="/productos"
          sx={{
            color: 'text.secondary', fontWeight: 700, fontSize: '0.85rem',
            '&:hover': { color: 'secondary.main', bgcolor: 'transparent' },
            display: { xs: 'none', md: 'flex' },
          }}
        >
          Ver todo
        </Button>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
            xl: 'repeat(5, minmax(0, 1fr))',
          },
          gap: { xs: 2, md: 3 },
          pt: 1,
          pb: 1,
        }}
      >
        {products.map((p) => {
          const isFav = favorites.includes(p.id);
          return (
            <Card
              key={p.id}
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
                transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease, border-color 0.25s ease',
                '@media (hover: hover)': {
                  '&:hover': {
                    transform: 'translateY(-6px)',
                    boxShadow:
                      '0 32px 60px -22px rgba(11,27,61,0.32), ' +
                      '0 10px 24px -8px rgba(0,178,169,0.22)',
                    borderColor: 'rgba(0,178,169,0.4)',
                    '& .product-actions': { opacity: 1, transform: 'translateX(0)' },
                    '& .product-image': { transform: 'scale(1.05)' },
                  },
                },
              }}
            >
              <Box
                onClick={() => onSelectProduct(p)}
                sx={{ position: 'relative', overflow: 'hidden', bgcolor: '#fff', p: 1.5, cursor: 'pointer', borderBottom: '1px solid rgba(11,27,61,0.05)' }}
              >
                {p.badge && (
                  <Chip
                    label={p.badge}
                    size="small"
                    sx={{
                      position: 'absolute', top: 12, left: 12, zIndex: 2,
                      bgcolor: p.oldPrice ? '#FF3B5C' : '#0B1B3D',
                      color: '#fff', fontWeight: 800, fontSize: '0.68rem',
                      letterSpacing: '0.05em', boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    }}
                  />
                )}

                <Stack spacing={1} className="product-actions" sx={{
                  position: 'absolute', top: 12, right: 12, zIndex: 2,
                  opacity: isFav ? 1 : 0, transform: isFav ? 'translateX(0)' : 'translateX(8px)',
                  transition: 'opacity 0.25s ease, transform 0.25s ease',
                  '@media (hover: none)': { opacity: 1, transform: 'translateX(0)' },
                }}>
                  <IconButton
                    aria-label={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(p.id);
                    }}
                    size="small"
                    sx={{
                      bgcolor: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      '&:hover': { bgcolor: 'secondary.main', color: '#fff' },
                    }}
                  >
                    {isFav
                      ? <FavoriteIcon fontSize="small" sx={{ color: '#FF3B5C' }} />
                      : <FavoriteBorderIcon fontSize="small" />}
                  </IconButton>
                </Stack>

                <CardMedia
                  className="product-image"
                  component="img"
                  height="210"
                  image={p.image}
                  alt={p.name}
                  sx={{ objectFit: 'contain', transition: 'transform 0.4s ease' }}
                />
              </Box>

              <CardContent sx={{ pb: 1.5, flexGrow: 1, pt: 2 }}>
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    color: 'text.secondary',
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                    mb: 0.5,
                  }}
                >
                  {p.category.toUpperCase()}
                </Typography>
                <Typography
                  variant="h6"
                  title={p.name}
                  onClick={() => onSelectProduct(p)}
                  sx={{
                    fontWeight: 700,
                    mb: 1.5,
                    fontSize: '1rem',
                    lineHeight: 1.3,
                    cursor: 'pointer',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    minHeight: '2.6em',
                    '&:hover': { color: 'secondary.main' },
                  }}
                >
                  {p.name}
                </Typography>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'baseline' }}>
                  <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800, fontSize: '1.1rem' }}>
                    {p.price == null ? 'Precio por confirmar' : formatUsd(p.price)}
                  </Typography>
                  {p.oldPrice && p.price != null && (
                    <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through', fontWeight: 600 }}>
                      ${p.oldPrice}
                    </Typography>
                  )}
                </Stack>
                <Typography variant="caption" sx={{ display: 'block', mt: 0.35, color: 'secondary.dark', fontWeight: 700 }}>
                  {p.price != null && bcvRate ? `≈ ${formatUsdAsBs(p.price, bcvRate.valor)}` : 'Precios a tasa BCV'}
                </Typography>
              </CardContent>

              <CardActions sx={{ p: 2, pt: 0, gap: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => onSelectProduct(p)}
                  sx={{ px: 1.5, py: 1, fontWeight: 700, borderRadius: 2.2, flexShrink: 0, whiteSpace: 'nowrap' }}
                >
                  Detalle
                </Button>
                <AddToCartButton product={p} fullWidth />
              </CardActions>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
};

/* ═══════════════════ TRUST BADGES ═══════════════════ */
const TrustBadges = () => {
  const items = [
    { icon: <LocalShippingIcon />, title: 'Envío Gratis desde $20', desc: 'Envío sin costo adicional en compras a partir de $20 USD.' },
    { icon: <VerifiedIcon />, title: 'Equipos Verificados', desc: 'Módulos y componentes revisados antes de entregar.' },
    { icon: <SupportAgentIcon />, title: 'Soporte Técnico 24/7', desc: 'Te asesoramos 24/7 sin compromiso.' },
  ];

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        mt: { xs: 6, md: 9 },
        mb: { xs: 4, md: 6 },
        px: { xs: 1, md: 2 },
        gap: { xs: 2, md: 3 },
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: { xs: 1.5, md: 3 },
          width: '100%',
          maxWidth: 1000,
          mx: 'auto',
        }}
      >
        {items.map((item, i) => (
          <Paper
            key={i}
            elevation={0}
            sx={{
              p: { xs: 1.5, sm: 2.5, md: 4 },
              height: '100%',
              textAlign: 'center',
              borderRadius: { xs: 3, md: 4 },
              background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(0,178,169,0.04) 100%)',
              border: '1px solid rgba(11,27,61,0.10)',
              boxShadow:
                '0 10px 24px -12px rgba(11,27,61,0.15), ' +
                '0 2px 6px -2px rgba(11,27,61,0.06)',
              transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""', position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
                width: '40%', height: 3,
                background: 'linear-gradient(90deg, transparent, #00B2A9, transparent)',
                opacity: 0, transition: 'opacity 0.3s ease',
              },
              '@media (hover: hover)': {
                '&:hover': {
                  transform: 'translateY(-6px)',
                  boxShadow: '0 28px 56px -22px rgba(0,178,169,0.35), 0 8px 20px -8px rgba(11,27,61,0.15)',
                  borderColor: 'rgba(0,178,169,0.35)',
                  '&::before': { opacity: 1 },
                  '& .trust-icon': { transform: 'scale(1.1) rotate(-4deg)', color: '#fff', bgcolor: 'secondary.main' },
                },
              },
            }}
          >
            <Box
              className="trust-icon"
              sx={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: { xs: 44, md: 68 }, height: { xs: 44, md: 68 },
                borderRadius: '50%', mb: { xs: 1.5, md: 2.5 },
                bgcolor: 'rgba(0,178,169,0.1)', color: 'secondary.main',
                transition: 'all 0.35s ease',
                '& svg': { fontSize: { xs: 22, md: 32 } },
              }}
            >
              {item.icon}
            </Box>
            <Typography variant="h6" gutterBottom
              sx={{ fontWeight: 800, fontSize: { xs: '0.8rem', sm: '1rem', md: '1.15rem' }, lineHeight: 1.2, mb: 0.5 }}>
              {item.title}
            </Typography>
            <Typography color="text.secondary"
              sx={{ fontSize: { xs: '0.7rem', md: '0.9rem' }, lineHeight: 1.5, display: { xs: 'none', sm: 'block' } }}>
              {item.desc}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Banda de agencias de envío y horario */}
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 1000,
          mx: 'auto',
          p: { xs: 2.2, sm: 3 },
          borderRadius: { xs: 3, md: 4 },
          bgcolor: '#FFFFFF',
          border: '1px solid rgba(11,27,61,0.10)',
          boxShadow:
            '0 10px 24px -12px rgba(11,27,61,0.14), ' +
            '0 2px 6px -2px rgba(11,27,61,0.05)',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' },
          gap: { xs: 2, md: 3 },
          alignItems: 'center',
        }}
      >
        <Box>
          <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800, fontSize: { xs: '1rem', md: '1.15rem' }, mb: 0.5 }}>
            Envíos todos los días a nivel nacional
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.2, lineHeight: 1.55 }}>
            Despachamos por <strong>Zoom</strong>, <strong>Tealca</strong> y <strong>MRW</strong> (gratis en compras desde $20 USD) o entregamos en Mérida. Precios siempre calculados a la tasa oficial BCV del día.
          </Typography>
          <Stack direction="row" spacing={0.8} sx={{ alignItems: 'center', color: 'secondary.dark' }}>
            <AccessTimeRoundedIcon sx={{ fontSize: 17 }} />
            <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.8rem' }}>
              Horario de atención: Lunes a Viernes · 8:00 a.m. – 5:00 p.m.
            </Typography>
          </Stack>
        </Box>

        <CourierLogos size="md" />
      </Paper>
    </Box>
  );
};

export default function Home() {
  const { products, loading, error } = useShop();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const featured = products.filter((product) => product.isFeatured);
  const heroProducts = featured.length ? featured.slice(0, 4) : products.slice(0, 4);

  return (
    <Container maxWidth="xl" disableGutters>
      {error && <Paper sx={{ p: 3, mb: 3, borderColor: '#f1c6c6' }}><Typography color="error">{error}</Typography></Paper>}
      <HeroCarousel products={heroProducts} onSelectProduct={setSelectedProduct} />
      {loading && products.length === 0 && (
        <Paper sx={{ p: 4, mb: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">Cargando productos…</Typography>
        </Paper>
      )}
      <ProductGrid
        title="Ofertas de la Semana"
        icon={<LocalOfferIcon sx={{ fontSize: 30, color: '#FF3B5C' }} />}
        products={products.filter((product) => product.price != null && product.oldPrice != null && product.oldPrice > product.price)}
        onSelectProduct={setSelectedProduct}
      />
      <ProductGrid
        title="Lo Más Vendido"
        icon={<WhatshotIcon sx={{ fontSize: 30, color: '#FF9800' }} />}
        products={products.filter((product) => product.isBestSeller)}
        onSelectProduct={setSelectedProduct}
      />
      <TrustBadges />
      <ProductGrid
        title="Nuevos Ingresos"
        icon={<NewReleasesIcon sx={{ fontSize: 30, color: 'primary.main' }} />}
        products={products.filter((product) => product.isNew)}
        onSelectProduct={setSelectedProduct}
      />
      <ProductGrid
        title="Selección destacada"
        icon={<HistoryIcon sx={{ fontSize: 30, color: 'text.secondary' }} />}
        products={featured}
        color="text.primary"
        onSelectProduct={setSelectedProduct}
      />
      <ProductDetailDialog
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </Container>
  );
}
