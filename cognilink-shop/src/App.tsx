import { HashRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import Layout from './components/Layout';
import Home from './pages/Home';
import Products from './pages/Products';
import Cart from './pages/Cart';
import Favorites from './pages/Favorites';
import { ShopProvider } from './store/ShopContext';
import Admin from './pages/Admin';
import Support from './pages/Support';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0B1B3D', light: '#1E3A6F', dark: '#050D1F', contrastText: '#fff' },
    secondary: { main: '#00B2A9', light: '#2DD4CB', dark: '#008B84', contrastText: '#fff' },
    text: { primary: '#0B1B3D', secondary: '#6B7280' },
    background: { default: '#F5F7FA', paper: '#FFFFFF' },
    divider: 'rgba(11, 27, 61, 0.08)',
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.05 },
    h2: { fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.1 },
    h3: { fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15 },
    h4: { fontWeight: 700, letterSpacing: '-0.015em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 700 },
    button: { fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollBehavior: 'smooth' },
        body: {
          '&::-webkit-scrollbar': { width: 10, height: 10 },
          '&::-webkit-scrollbar-track': { background: '#DFE6F0' },
          '&::-webkit-scrollbar-thumb': { background: 'rgba(11,27,61,0.15)', borderRadius: 8 },
          '&::-webkit-scrollbar-thumb:hover': { background: 'rgba(11,27,61,0.3)' },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          paddingInline: 22,
          paddingBlock: 10,
          transition: 'all 0.25s ease',
        },
      },
      variants: [
        {
          props: { variant: 'contained', color: 'primary' },
          style: {
            background: 'linear-gradient(135deg, #0B1B3D 0%, #1E3A6F 100%)',
            boxShadow: '0 8px 20px -8px rgba(11, 27, 61, 0.5)',
            '&:hover': {
              background: 'linear-gradient(135deg, #0B1B3D 0%, #00B2A9 100%)',
              boxShadow: '0 14px 28px -10px rgba(0, 178, 169, 0.6)',
              '@media (hover: hover)': { transform: 'translateY(-1px)' },
            },
            '&.Mui-disabled': {
              background: 'rgba(11, 27, 61, 0.08)',
              color: 'rgba(11, 27, 61, 0.45)',
              boxShadow: 'none',
            },
          },
        },
        {
          props: { variant: 'contained', color: 'secondary' },
          style: {
            background: 'linear-gradient(135deg, #00B2A9 0%, #2DD4CB 100%)',
            boxShadow: '0 8px 20px -8px rgba(0, 178, 169, 0.6)',
            '&:hover': {
              background: 'linear-gradient(135deg, #008B84 0%, #00B2A9 100%)',
              boxShadow: '0 14px 28px -10px rgba(0, 178, 169, 0.75)',
              '@media (hover: hover)': { transform: 'translateY(-1px)' },
            },
            '&.Mui-disabled': {
              background: 'rgba(11, 27, 61, 0.08)',
              color: 'rgba(11, 27, 61, 0.45)',
              boxShadow: 'none',
            },
          },
        },
        {
          props: { variant: 'outlined', color: 'primary' },
          style: {
            borderWidth: 2,
            '&:hover': { borderWidth: 2, backgroundColor: 'rgba(11,27,61,0.04)' },
          },
        },
      ],
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 18,
          border: '1px solid rgba(11,27,61,0.06)',
          transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease, border-color 0.25s ease',
          overflow: 'hidden',
        },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 700, borderRadius: 8 } } },
  },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ShopProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="productos" element={<Products />} />
              <Route path="carrito" element={<Cart />} />
              <Route path="favoritos" element={<Favorites />} />
              <Route path="soporte" element={<Support />} />
              <Route path="admin" element={<Admin />} />
            </Route>
          </Routes>
        </HashRouter>
      </ShopProvider>
    </ThemeProvider>
  );
}
