import { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Button, Container, InputBase, Box, IconButton, Drawer, List,
  ListItemText, alpha, Typography, Badge, Divider, Fab, Zoom, Stack,
  ListItemButton, useScrollTrigger, Tooltip, useMediaQuery, useTheme, keyframes,
} from '@mui/material';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import SearchIcon from '@mui/icons-material/Search';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import InstagramIcon from '@mui/icons-material/Instagram';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import logoLetras from '../assets/cognilink-logo-full.jpeg';
import { useShop } from '../store/ShopContext';
import { formatBs, formatUsd } from '../lib/bcv';
import {
  buildWhatsAppChatUrl,
  STORE_EMAIL,
  STORE_INSTAGRAM_HANDLE,
  STORE_INSTAGRAM_URL,
} from '../lib/whatsapp';
import CartFeedbackToast from './CartFeedbackToast';

const cartBump = keyframes`
  0% { transform: scale(1); }
  45% { transform: scale(1.18); }
  100% { transform: scale(1); }
`;

const navItems = [
  { label: 'Inicio', path: '/' },
  { label: 'Catálogo', path: '/productos' },
  { label: 'Soporte', path: '/soporte' },
  { label: 'Carrito', path: '/carrito' },
];

const footerSupportLinks = [
  { label: 'Soporte Técnico', to: '/soporte?tema=tecnico' },
  { label: 'Términos y Condiciones', to: '/soporte?tema=terminos' },
  { label: 'Política de Privacidad', to: '/soporte?tema=privacidad' },
  { label: 'Devoluciones', to: '/soporte?tema=devoluciones' },
];

function ScrollTop({ hide = false }: { hide?: boolean }) {
  const trigger = useScrollTrigger({ disableHysteresis: true, threshold: 400 });
  const handleClick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  return (
    <Zoom in={trigger && !hide}>
      <Fab
        onClick={handleClick}
        size="medium"
        aria-label="Volver arriba"
        sx={{
          position: 'fixed', bottom: 32, right: 32, zIndex: 1200,
          background: 'linear-gradient(135deg, #0B1B3D, #1E3A6F)', color: '#fff',
          '&:hover': { background: 'linear-gradient(135deg, #0B1B3D, #00B2A9)' },
          boxShadow: '0 12px 24px -8px rgba(11,27,61,0.5)',
        }}
      >
        <KeyboardArrowUpIcon />
      </Fab>
    </Zoom>
  );
}

export default function Layout() {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const { cartTotals, cartNotice, lastAddedId, favorites, searchQuery, setSearchQuery } = useShop();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (pathname !== '/productos') {
      navigate('/productos');
    }
  };

  const cartCount = cartTotals.totalItems;
  const favoritesCount = favorites.length;
  const toastOpen = Boolean(cartNotice?.open) && pathname !== '/carrito';
  const cartTooltip = cartCount > 0
    ? `Ver carrito (${cartCount}) · ${formatUsd(cartTotals.confirmedSubtotal)} USD${
        cartTotals.confirmedSubtotalBs != null && cartTotals.confirmedSubtotal > 0
          ? ` (${formatBs(cartTotals.confirmedSubtotalBs)})`
          : ''
      }`
    : 'Carrito de compras';

  // Estilo compartido para los iconos de acción del header (favoritos + carrito)
  const headerIconSx = {
    color: 'primary.main',
    border: '1px solid rgba(11,27,61,0.08)',
    bgcolor: 'rgba(255,255,255,0.6)',
    width: 42,
    height: 42,
    transition: 'all 0.25s ease',
  };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <img src={logoLetras} alt="Cognilink" style={{ height: 42, borderRadius: 4, mixBlendMode: 'multiply' }} />
        <IconButton onClick={() => setMobileOpen(false)}><CloseIcon /></IconButton>
      </Box>
      <Divider />
      <List sx={{ px: 2, py: 2 }}>
        {navItems.map((item) => {
          const active = pathname === item.path;
          return (
            <ListItemButton
              key={item.label}
              component={Link}
              to={item.path}
              sx={{
                borderRadius: 2, mb: 1, py: 1.4,
                bgcolor: active ? 'rgba(0,178,169,0.10)' : 'transparent',
                color: active ? 'secondary.main' : 'primary.main',
                '&:hover': { bgcolor: 'rgba(0,178,169,0.08)' },
              }}
            >
              <ListItemText
                primary={item.label}
                slotProps={{ primary: { sx: { fontWeight: 700, fontSize: '1.05rem' } } }}
              />
            </ListItemButton>
          );
        })}
      </List>

      {/* Accesos rápidos en móvil */}
      <Stack direction="row" spacing={2} sx={{ px: 3, mb: 2 }}>
        <Button
          fullWidth
          variant="outlined"
          component={Link}
          to="/favoritos"
          startIcon={<FavoriteBorderIcon />}
          sx={{ borderRadius: 2.5, fontWeight: 700 }}
        >
          Favoritos
        </Button>
        <Button
          fullWidth
          variant="outlined"
          component={Link}
          to="/carrito"
          startIcon={<ShoppingBagOutlinedIcon />}
          sx={{ borderRadius: 2.5, fontWeight: 700 }}
        >
          Carrito
        </Button>
      </Stack>

      <Box sx={{ mt: 'auto', p: 3, bgcolor: '#DFE6F0' }}>
        <Typography variant="caption" color="text.secondary">© {new Date().getFullYear()} Cognilink</Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {/* ───── Fondo decorativo global ───── */}
      <Box
        aria-hidden
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          overflow: 'hidden',
          pointerEvents: 'none',
          bgcolor: '#DFE6F0',
        }}
      >
        {/* Blob turquesa — arriba derecha */}
        <Box sx={{
          position: 'absolute', top: '-25%', right: '-12%',
          width: { xs: '100vw', md: '65vw' },
          height: { xs: '100vw', md: '65vw' },
          background: 'radial-gradient(circle, rgba(0,178,169,0.08) 0%, rgba(0,178,169,0) 65%)',
          filter: 'blur(80px)',
        }} />

        {/* Blob azul marino — abajo izquierda */}
        <Box sx={{
          position: 'absolute', bottom: '-15%', left: '-20%',
          width: { xs: '90vw', md: '55vw' },
          height: { xs: '90vw', md: '55vw' },
          background: 'radial-gradient(circle, rgba(11,27,61,0.025) 0%, rgba(11,27,61,0) 65%)',
          filter: 'blur(90px)',
        }} />

        {/* Blob turquesa claro — centro inferior */}
        <Box sx={{
          position: 'absolute', bottom: '15%', right: '20%',
          width: { xs: '75vw', md: '42vw' },
          height: { xs: '75vw', md: '42vw' },
          background: 'radial-gradient(circle, rgba(45,212,203,0.04) 0%, rgba(45,212,203,0) 65%)',
          filter: 'blur(100px)',
        }} />

        {/* Malla de puntos */}
        <Box sx={{
          position: 'absolute', inset: 0, opacity: 0.12,
          backgroundImage: 'radial-gradient(rgba(11,27,61,0.14) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          maskImage: 'radial-gradient(ellipse at 50% 40%, black 20%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 40%, black 20%, transparent 78%)',
        }} />

        {/* Rejilla sutil */}
        <Box sx={{
          position: 'absolute', inset: 0, opacity: 0.08,
          backgroundImage:
            'linear-gradient(rgba(11,27,61,0.05) 1px, transparent 1px),' +
            'linear-gradient(90deg, rgba(11,27,61,0.05) 1px, transparent 1px)',
          backgroundSize: '140px 140px, 140px 140px',
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 20%, transparent 75%)',
        }} />

        {/* Viñeta */}
        <Box sx={{
          position: 'absolute', inset: 0,
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0) 35%, rgba(223,230,240,0.75) 100%)',
        }} />

        {/* Grano fino */}
        <Box sx={{
          position: 'absolute', inset: 0, opacity: 0.05,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          mixBlendMode: 'overlay',
        }} />
      </Box>

      {/* Header */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          zIndex: (t) => t.zIndex.drawer + 1,
          backdropFilter: 'saturate(180%) blur(20px)',
          backgroundColor: 'rgba(255,255,255,0.94)',
          borderBottom: '1px solid rgba(11,27,61,0.07)',
          boxShadow: '0 4px 24px rgba(11,27,61,0.035)',
        }}
      >
        {/* Barra superior de envío gratis y tasa BCV */}
        <Box
          sx={{
            bgcolor: '#0B1B3D',
            color: '#fff',
            py: 0.7,
            px: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            columnGap: { xs: 1.5, sm: 2.5 },
            rowGap: 0.4,
            borderBottom: '1px solid rgba(0,178,169,0.35)',
          }}
        >
          <Stack direction="row" spacing={0.8} sx={{ alignItems: 'center' }}>
            <LocalShippingIcon sx={{ fontSize: 16, color: '#2DD4CB' }} />
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                letterSpacing: '0.02em',
                fontSize: { xs: '0.73rem', sm: '0.8rem' },
                textAlign: 'center',
              }}
            >
              Envíos gratis desde{' '}
              <Box component="span" sx={{ color: '#2DD4CB', fontWeight: 800 }}>
                $20 USD
              </Box>
            </Typography>
          </Stack>

          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              fontSize: { xs: '0.73rem', sm: '0.8rem' },
              color: '#2DD4CB',
              textAlign: 'center',
            }}
          >
            Precios a tasa BCV
          </Typography>
        </Box>

        <Toolbar sx={{ px: { xs: 2, md: 4 }, py: 1.2, minHeight: { xs: 68, md: 76 } }}>
          <IconButton
            color="primary"
            edge="start"
            onClick={() => setMobileOpen(true)}
            sx={{ mr: 1.5, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Box component={Link} to="/" sx={{ display: 'flex', alignItems: 'center', mr: { xs: 2, md: 5 }, textDecoration: 'none' }}>
            <Box component="img" src={logoLetras} alt="Cognilink" sx={{ height: { xs: 36, md: 44 }, width: 'auto', mixBlendMode: 'multiply' }} />
          </Box>

          <Stack direction="row" spacing={0.5} sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}>
            {navItems.map((item) => {
              const active = pathname === item.path;
              return (
                <Button
                  key={item.label}
                  component={Link}
                  to={item.path}
                  disableRipple
                  sx={{
                    position: 'relative', px: 2, py: 1, color: active ? 'primary.main' : 'text.secondary',
                    fontSize: '0.95rem', fontWeight: 700,
                    '&:hover': { color: 'primary.main', bgcolor: 'transparent' },
                    '&::after': {
                      content: '""', position: 'absolute', left: '20%', right: '20%', bottom: 4, height: 2,
                      borderRadius: 2,
                      background: active ? 'linear-gradient(90deg, #0B1B3D, #00B2A9)' : 'transparent',
                      transition: 'all 0.3s ease',
                    },
                    '&:hover::after': {
                      left: '20%', right: '20%',
                      background: 'linear-gradient(90deg, #0B1B3D, #00B2A9)',
                    },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Stack>

          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
              display: { xs: 'none', sm: 'flex' }, alignItems: 'center', ml: 'auto',
              bgcolor: alpha('#0B1B3D', 0.04), border: '1px solid rgba(11,27,61,0.06)',
              borderRadius: 3, px: 1.8, py: 0.8, width: { sm: 200, md: 280 },
              transition: 'width 0.25s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
              '&:focus-within': {
                width: { sm: 240, md: 340 }, bgcolor: '#fff',
                boxShadow: '0 8px 20px -10px rgba(11,27,61,0.25)',
                borderColor: 'secondary.main',
              },
            }}
          >
            <SearchIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
            <InputBase
              placeholder="Buscar productos…"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              sx={{ color: 'primary.main', width: '100%', fontSize: '0.92rem' }}
            />
          </Box>

          {/* Acciones del header: Favoritos + Carrito */}
          <Stack
            direction="row"
            spacing={1}
            sx={{ ml: { xs: 'auto', sm: 2 }, alignItems: 'center', flexShrink: 0 }}
          >
            {/* Favoritos */}
            <Tooltip title="Favoritos" arrow>
              <IconButton
                component={Link}
                to="/favoritos"
                aria-label="Favoritos"
                sx={{
                  ...headerIconSx,
                  display: { xs: 'none', sm: 'inline-flex' },
                  '&:hover': {
                    bgcolor: 'rgba(255,59,92,0.08)',
                    borderColor: 'rgba(255,59,92,0.35)',
                    color: '#FF3B5C',
                  },
                }}
              >
                <Badge
                  badgeContent={favoritesCount}
                  sx={{
                    '& .MuiBadge-badge': {
                      fontWeight: 700,
                      bgcolor: '#FF3B5C',
                      color: '#fff',
                    },
                  }}
                >
                  <FavoriteBorderIcon />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* Carrito */}
            <Tooltip title={cartTooltip} arrow>
              <IconButton
                component={Link}
                to="/carrito"
                aria-label="Carrito de compras"
                sx={{
                  ...headerIconSx,
                  '&:hover': {
                    bgcolor: 'rgba(0,178,169,0.1)',
                    borderColor: 'secondary.main',
                    color: 'secondary.main',
                  },
                }}
              >
                <Box
                  component="span"
                  key={lastAddedId}
                  sx={{
                    display: 'inline-flex',
                    animation: lastAddedId > 0
                      ? `${cartBump} 0.36s cubic-bezier(0.22, 1, 0.36, 1)`
                      : 'none',
                  }}
                >
                  <Badge
                    badgeContent={cartCount}
                    color="secondary"
                    sx={{ '& .MuiBadge-badge': { fontWeight: 700 } }}
                  >
                    <ShoppingBagOutlinedIcon />
                  </Badge>
                </Box>
              </IconButton>
            </Tooltip>
          </Stack>
        </Toolbar>

        {/* Buscador móvil */}
        <Box sx={{ display: { xs: 'block', sm: 'none' }, px: 2, pb: 1.5 }}>
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
              display: 'flex', alignItems: 'center',
              bgcolor: alpha('#0B1B3D', 0.05), borderRadius: 2.5, px: 1.5, py: 0.75,
            }}
          >
            <SearchIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
            <InputBase
              placeholder="Buscar productos…"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              sx={{ color: 'primary.main', width: '100%', fontSize: '0.92rem' }}
            />
          </Box>
        </Box>
      </AppBar>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: 280, border: 'none' } }}
      >
        {drawer}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, py: { xs: 3, md: 5 }, px: { xs: 2, sm: 4, md: 5, lg: 6 }, width: '100%', maxWidth: 1720, mx: 'auto' }}>
        <Outlet />
      </Box>

      <ScrollTop hide={isXs && toastOpen} />
      <CartFeedbackToast />

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          position: 'relative',
          color: '#fff',
          pt: { xs: 6, md: 8 },
          pb: 4,
          mt: 8,
          background: 'linear-gradient(180deg, #0B1B3D 0%, #050D1F 100%)',
          overflow: 'hidden',
        }}
      >
        <Box sx={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 3,
          background: 'linear-gradient(90deg, transparent, #00B2A9, transparent)',
        }} />

        <Box sx={{
          position: 'absolute', top: '-40%', right: '-10%',
          width: '600px', height: '600px',
          background: 'radial-gradient(circle, rgba(0,178,169,0.10) 0%, transparent 70%)',
          filter: 'blur(60px)', pointerEvents: 'none',
        }} />

        <Container maxWidth="xl" sx={{ position: 'relative' }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: '1fr 1fr',
                md: '2.2fr 1fr 1fr 1.8fr',
              },
              gap: { xs: 4, md: 5 },
              alignItems: 'flex-start',
              mb: { xs: 5, md: 6 },
            }}
          >
            <Box>
              <Box sx={{
                bgcolor: '#fff', px: 1.5, py: 1, borderRadius: 2.5,
                display: 'inline-flex', alignItems: 'center', mb: 2.5,
                boxShadow: '0 8px 24px -10px rgba(0,0,0,0.4)',
              }}>
                <img src={logoLetras} alt="Cognilink" style={{ height: 40, width: 'auto' }} />
              </Box>
              <Typography
                variant="body2"
                sx={{
                  color: 'rgba(255,255,255,0.62)',
                  lineHeight: 1.85,
                  mb: 3,
                  maxWidth: 340,
                  fontSize: '0.9rem',
                }}
              >
                Innovación electrónica conectada. Módulos y electrónica seleccionada con precios siempre a tasa BCV, soporte técnico 24/7, envíos todos los días por Zoom, Tealca y MRW (gratis desde $20 USD) y atención Lun–Vie 8:00 a.m. – 5:00 p.m.
              </Typography>

              <Stack direction="row" spacing={1.2}>
                {[
                  {
                    label: `Instagram (${STORE_INSTAGRAM_HANDLE})`,
                    href: STORE_INSTAGRAM_URL,
                    icon: <InstagramIcon sx={{ fontSize: 18 }} />,
                    external: true,
                  },
                  {
                    label: 'WhatsApp Cognilink',
                    href: buildWhatsAppChatUrl('Hola equipo de Cognilink, quisiera hacer una consulta.'),
                    icon: <WhatsAppIcon sx={{ fontSize: 18 }} />,
                    external: true,
                  },
                  {
                    label: STORE_EMAIL,
                    href: `mailto:${STORE_EMAIL}`,
                    icon: <EmailOutlinedIcon sx={{ fontSize: 18 }} />,
                    external: false,
                  },
                ].map((social) => (
                  <Tooltip key={social.label} title={social.label} arrow>
                    <IconButton
                      component="a"
                      href={social.href}
                      aria-label={social.label}
                      target={social.external ? '_blank' : undefined}
                      rel={social.external ? 'noopener noreferrer' : undefined}
                      size="small"
                      sx={{
                        color: '#fff',
                        bgcolor: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.10)',
                        width: 40, height: 40,
                        transition: 'all 0.25s ease',
                        '&:hover': {
                          bgcolor: 'secondary.main',
                          borderColor: 'secondary.main',
                          transform: 'translateY(-3px)',
                          boxShadow: '0 8px 20px -8px rgba(0,178,169,0.7)',
                        },
                      }}
                    >
                      {social.icon}
                    </IconButton>
                  </Tooltip>
                ))}
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" sx={{ color: 'secondary.main', fontWeight: 800, letterSpacing: '0.12em', fontSize: '0.75rem', mb: 2.5 }}>
                TIENDA
              </Typography>
              <Stack spacing={1.4}>
                {navItems.map((item) => (
                  <Typography
                    key={item.label}
                    component={Link}
                    to={item.path}
                    sx={{
                      color: 'rgba(255,255,255,0.68)', fontSize: '0.9rem', fontWeight: 500,
                      textDecoration: 'none', width: 'fit-content',
                      transition: 'all 0.2s',
                      '&:hover': { color: '#fff', transform: 'translateX(3px)' },
                    }}
                  >
                    {item.label}
                  </Typography>
                ))}
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" sx={{ color: 'secondary.main', fontWeight: 800, letterSpacing: '0.12em', fontSize: '0.75rem', mb: 2.5 }}>
                SOPORTE
              </Typography>
              <Stack spacing={1.4}>
                {footerSupportLinks.map((item) => (
                  <Typography
                    key={item.label}
                    component={Link}
                    to={item.to}
                    sx={{
                      color: 'rgba(255,255,255,0.68)', fontSize: '0.9rem', fontWeight: 500,
                      textDecoration: 'none', width: 'fit-content',
                      transition: 'all 0.2s',
                      '&:hover': { color: '#fff', transform: 'translateX(3px)' },
                    }}
                  >
                    {item.label}
                  </Typography>
                ))}
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" sx={{ color: 'secondary.main', fontWeight: 800, letterSpacing: '0.12em', fontSize: '0.75rem', mb: 2.5 }}>
                NEWSLETTER
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.62)', mb: 2.5, fontSize: '0.88rem', lineHeight: 1.7 }}>
                Recibe ofertas exclusivas y lanzamientos directo a tu correo.
              </Typography>

              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 1,
                bgcolor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 2.5, p: 0.5, pl: 2,
                transition: 'all 0.25s ease',
                '&:focus-within': {
                  borderColor: 'secondary.main',
                  bgcolor: 'rgba(255,255,255,0.09)',
                  boxShadow: '0 0 0 3px rgba(0,178,169,0.15)',
                },
              }}>
                <InputBase
                  placeholder="tu@correo.com"
                  sx={{
                    flexGrow: 1, minWidth: 0, color: '#fff', fontSize: '0.9rem',
                    '& input::placeholder': { color: 'rgba(255,255,255,0.4)', opacity: 1 },
                  }}
                />
                <Button
                  variant="contained" color="secondary" size="small"
                  endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                  sx={{ px: 2.2, py: 0.9, fontWeight: 800, fontSize: '0.8rem', flexShrink: 0, whiteSpace: 'nowrap' }}
                >
                  Suscribir
                </Button>
              </Box>

              <Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem' }}>
                Sin spam. Puedes darte de baja cuando quieras.
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mb: 3 }} />

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ justifyContent: 'space-between', alignItems: 'center', pr: { sm: 9 } }}
          >
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.42)', fontSize: '0.78rem' }}>
              © {new Date().getFullYear()} Cognilink. Todos los derechos reservados.
            </Typography>

            <Stack direction="row" spacing={3}>
              {[
                { label: 'Términos', to: '/soporte?tema=terminos' },
                { label: 'Privacidad', to: '/soporte?tema=privacidad' },
                { label: 'Soporte', to: '/soporte?tema=tecnico' },
              ].map((t) => (
                <Typography
                  key={t.label}
                  component={Link}
                  to={t.to}
                  variant="caption"
                  sx={{
                    color: 'rgba(255,255,255,0.42)', fontSize: '0.78rem', textDecoration: 'none',
                    transition: 'color 0.2s', '&:hover': { color: '#fff' },
                  }}
                >
                  {t.label}
                </Typography>
              ))}
            </Stack>
          </Stack>
        </Container>
      </Box>
    </>
  );
}
