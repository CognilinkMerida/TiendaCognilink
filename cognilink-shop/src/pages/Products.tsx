import { useEffect, useMemo, useState } from 'react';
import {
  Typography, Box, Card, CardContent, CardMedia, CardActions,
  Button, Chip, Divider, Stack, IconButton, Container,
  Breadcrumbs, Link as MuiLink, MenuItem, Select, FormControl,
  Checkbox, FormGroup, FormControlLabel, Slider, Drawer, useMediaQuery, useTheme,
  CircularProgress,
} from '@mui/material';
import { Link } from 'react-router-dom';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import TuneIcon from '@mui/icons-material/Tune';
import CloseIcon from '@mui/icons-material/Close';
import StarIcon from '@mui/icons-material/Star';
import { useShop } from '../store/ShopContext';
import type { Product } from '../store/ShopContext';
import ProductDetailDialog from '../components/ProductDetailDialog';


/* ═══════════════════ SIDEBAR DE FILTROS ═══════════════════ */
const FiltersContent = ({
  categories, setCategories,
  brands, setBrands,
  priceRange, setPriceRange,
  categoriesList, brandsList, maxPrice,
  onClear,
}: any) => (
  <Box>
    <Stack
      direction="row"
      sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}
    >
      <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800 }}>
        Filtros
      </Typography>
      <Button
        size="small"
        onClick={onClear}
        sx={{ color: 'secondary.main', fontWeight: 700, fontSize: '0.8rem', '&:hover': { bgcolor: 'transparent' } }}
      >
        Limpiar
      </Button>
    </Stack>

    <Divider sx={{ mb: 2 }} />

    <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: '0.05em', mb: 1.5 }}>
      CATEGORÍA
    </Typography>
    <FormGroup sx={{ mb: 3 }}>
      {categoriesList.map((c: string) => (
        <FormControlLabel
          key={c}
          control={
            <Checkbox
              size="small"
              checked={categories.includes(c)}
              onChange={(e) =>
                setCategories((prev: string[]) =>
                  e.target.checked ? [...prev, c] : prev.filter((x) => x !== c)
                )
              }
              sx={{ color: 'rgba(11,27,61,0.3)', '&.Mui-checked': { color: 'secondary.main' } }}
            />
          }
          label={<Typography variant="body2" sx={{ fontWeight: 600 }}>{c}</Typography>}
        />
      ))}
    </FormGroup>

    <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: '0.05em', mb: 1.5 }}>
      MARCA
    </Typography>
    <FormGroup sx={{ mb: 3 }}>
      {brandsList.map((b: string) => (
        <FormControlLabel
          key={b}
          control={
            <Checkbox
              size="small"
              checked={brands.includes(b)}
              onChange={(e) =>
                setBrands((prev: string[]) =>
                  e.target.checked ? [...prev, b] : prev.filter((x) => x !== b)
                )
              }
              sx={{ color: 'rgba(11,27,61,0.3)', '&.Mui-checked': { color: 'secondary.main' } }}
            />
          }
          label={<Typography variant="body2" sx={{ fontWeight: 600 }}>{b}</Typography>}
        />
      ))}
    </FormGroup>

    <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: '0.05em', mb: 1 }}>
      PRECIO
    </Typography>
    <Box sx={{ px: 1 }}>
      <Slider
        value={priceRange}
        onChange={(_, value) => setPriceRange(Array.isArray(value) ? value : [0, value])}
        valueLabelDisplay="auto"
        min={0}
        max={maxPrice}
        valueLabelFormat={(v) => `$${v}`}
        sx={{ color: 'secondary.main' }}
      />
      <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
          ${priceRange[0]}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
          ${priceRange[1]}
        </Typography>
      </Stack>
    </Box>
  </Box>
);

/* ═════════════════════════ MAIN ═════════════════════════ */
export default function Products() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { products, loading, error, addToCart, toggleFavorite, favorites, cart, searchQuery, setSearchQuery } = useShop();
  const categoriesList = [...new Set(products.map((product) => product.category))].sort();
  const brandsList = [...new Set(products.map((product) => product.brand).filter(Boolean))].sort();
  const rawMax = Math.max(...products.flatMap((product) => product.price == null ? [] : [product.price]), 10);
  const maxPrice = Math.max(10, Math.ceil((rawMax + 5) / 10) * 10);

  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number[]>([0, maxPrice]);
  const [sortBy, setSortBy] = useState('relevancia');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => setPriceRange([0, maxPrice]), [maxPrice]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const catOk = categories.length === 0 || categories.includes(p.category);
      const brandOk = brands.length === 0 || brands.includes(p.brand);
      const priceOk = p.price == null || (p.price >= priceRange[0] && p.price <= priceRange[1]);
      const queryOk = !normalizedQuery
        || p.name.toLowerCase().includes(normalizedQuery)
        || p.description.toLowerCase().includes(normalizedQuery)
        || p.category.toLowerCase().includes(normalizedQuery)
        || p.brand.toLowerCase().includes(normalizedQuery);
      return catOk && brandOk && priceOk && queryOk;
    });

    switch (sortBy) {
      case 'precio-asc': list = [...list].sort((a, b) => a.price == null ? (b.price == null ? 0 : 1) : b.price == null ? -1 : a.price - b.price); break;
      case 'precio-desc': list = [...list].sort((a, b) => a.price == null ? (b.price == null ? 0 : 1) : b.price == null ? -1 : b.price - a.price); break;
      case 'rating': list = [...list].sort((a, b) => b.rating - a.rating); break;
      default: break;
    }
    return list;
  }, [products, categories, brands, priceRange, sortBy, normalizedQuery]);

  const clearFilters = () => {
    setCategories([]);
    setBrands([]);
    setPriceRange([0, maxPrice]);
    setSearchQuery('');
  };

  const activeFiltersCount = categories.length + brands.length + (normalizedQuery ? 1 : 0) + (priceRange[0] > 0 || priceRange[1] < maxPrice ? 1 : 0);

  return (
    <Container maxWidth="xl" disableGutters>
      {/* ═══ Header ═══ */}
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 2 }}>
          <MuiLink component={Link} to="/" underline="hover" color="text.secondary" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
            Inicio
          </MuiLink>
          <Typography color="primary.main" sx={{ fontSize: '0.85rem', fontWeight: 700 }}>
            Catálogo
          </Typography>
        </Breadcrumbs>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'flex-end' },
          }}
        >
          <Box>
            <Typography
              variant="h3"
              color="primary.main"
              sx={{ fontWeight: 800, fontSize: { xs: '2rem', md: '2.6rem' }, mb: 0.5, letterSpacing: '-0.02em' }}
            >
              Catálogo completo
            </Typography>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography color="text.secondary" sx={{ fontSize: '1rem' }}>
                {filtered.length} {filtered.length === 1 ? 'producto' : 'productos'} disponibles
              </Typography>
              {normalizedQuery && (
                <Chip
                  size="small"
                  label={`Búsqueda: "${searchQuery.trim()}"`}
                  onDelete={() => setSearchQuery('')}
                  sx={{ fontWeight: 700, bgcolor: 'rgba(0,178,169,0.12)', color: 'secondary.dark' }}
                />
              )}
            </Stack>
          </Box>

          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            {isMobile && (
              <Button
                variant="outlined"
                startIcon={<TuneIcon />}
                onClick={() => setFiltersOpen(true)}
                sx={{ borderRadius: 2.5, fontWeight: 700 }}
              >
                Filtros {activeFiltersCount > 0 && `(${activeFiltersCount})`}
              </Button>
            )}

            <FormControl size="small" sx={{ minWidth: 180 }}>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                sx={{
                  borderRadius: 2.5, bgcolor: '#fff', fontWeight: 700, fontSize: '0.9rem',
                  '& fieldset': { borderColor: 'rgba(11,27,61,0.08)' },
                  '&:hover fieldset': { borderColor: 'secondary.main' },
                }}
              >
                <MenuItem value="relevancia">Relevancia</MenuItem>
                <MenuItem value="precio-asc">Precio: menor a mayor</MenuItem>
                <MenuItem value="precio-desc">Precio: mayor a menor</MenuItem>
                <MenuItem value="rating">Mejor valorados</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>
      </Box>

      {/* ═══ Layout: Sidebar + Grid ═══ */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '260px 1fr' },
          gap: { xs: 3, md: 4 },
          alignItems: 'flex-start',
        }}
      >
        {/* ─── Sidebar desktop ─── */}
        <Box
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'sticky',
            top: 126,
            maxHeight: 'calc(100vh - 146px)',
            overflowY: 'auto',
            bgcolor: '#fff',
            border: '1px solid rgba(11,27,61,0.06)',
            borderRadius: 4,
            p: 3,
          }}
        >
          <FiltersContent
            categories={categories} setCategories={setCategories}
            brands={brands} setBrands={setBrands}
            categoriesList={categoriesList} brandsList={brandsList} maxPrice={maxPrice}
            priceRange={priceRange} setPriceRange={setPriceRange}
            onClear={clearFilters}
          />
        </Box>

        {/* ─── Grid de productos ─── */}
        <Box>
          {loading && products.length === 0 ? (
            <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 320, bgcolor: '#fff', borderRadius: 4 }}>
              <Stack spacing={2} sx={{ alignItems: 'center' }}>
                <CircularProgress color="secondary" />
                <Typography color="text.secondary">Cargando catálogo…</Typography>
              </Stack>
            </Box>
          ) : error ? (
            <Box sx={{ p: 4, bgcolor: '#fff', borderRadius: 4, border: '1px solid rgba(11,27,61,0.06)' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>No se pudo conectar con el catálogo</Typography>
              <Typography color="text.secondary">{error}</Typography>
            </Box>
          ) : filtered.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                py: 10,
                bgcolor: '#fff',
                borderRadius: 4,
                border: '1px solid rgba(11,27,61,0.06)',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                No se encontraron productos
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Prueba ajustando los filtros
              </Typography>
              <Button variant="contained" color="secondary" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            </Box>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  lg: 'repeat(3, 1fr)',
                  xl: 'repeat(4, 1fr)',
                },
                gap: { xs: 2, md: 3 },
              }}
            >
              {filtered.map((product) => (
                <Card
                  key={product.id}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    position: 'relative',
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      boxShadow: '0 24px 48px -20px rgba(11,27,61,0.25)',
                      borderColor: 'rgba(0,178,169,0.3)',
                      '& .product-actions': { opacity: 1, transform: 'translateX(0)' },
                      '& .product-image': { transform: 'scale(1.06)' },
                    },
                  }}
                >
                  {/* Imagen */}
                  <Box
                    onClick={() => setSelectedProduct(product)}
                    sx={{
                      position: 'relative',
                      overflow: 'hidden',
                      aspectRatio: '4/3',
                      bgcolor: '#fff',
                      p: 1.5,
                      cursor: 'pointer',
                      borderBottom: '1px solid rgba(11,27,61,0.05)',
                    }}
                  >
                    {product.badge && (
                      <Chip
                        label={product.badge}
                        size="small"
                        sx={{
                          position: 'absolute', top: 12, left: 12, zIndex: 2,
                          bgcolor: product.badge.startsWith('-') ? '#FF3B5C' : '#0B1B3D',
                          color: '#fff', fontWeight: 800, fontSize: '0.65rem',
                          letterSpacing: '0.04em',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                          height: 22,
                        }}
                      />
                    )}

                    <Stack
                      spacing={1}
                      className="product-actions"
                      sx={{
                        position: 'absolute', top: 12, right: 12, zIndex: 2,
                        opacity: favorites.includes(product.id) ? 1 : 0,
                        transform: favorites.includes(product.id) ? 'translateX(0)' : 'translateX(8px)',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      <IconButton
                        size="small"
                        aria-label={favorites.includes(product.id) ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(product.id);
                        }}
                        sx={{
                          bgcolor: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                          '&:hover': { bgcolor: 'secondary.main', color: '#fff' },
                        }}
                      >
                        {favorites.includes(product.id)
                          ? <FavoriteIcon sx={{ fontSize: 18, color: '#FF3B5C' }} />
                          : <FavoriteBorderIcon sx={{ fontSize: 18 }} />}
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label="Ver ficha del producto"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProduct(product);
                        }}
                        sx={{
                          bgcolor: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                          '&:hover': { bgcolor: 'secondary.main', color: '#fff' },
                        }}
                      >
                        <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                    </Stack>

                    <CardMedia
                      className="product-image"
                      component="img"
                      image={product.image}
                      alt={product.name}
                      sx={{
                        width: '100%', height: '100%',
                        objectFit: 'contain',
                        transition: 'transform 0.5s ease',
                      }}
                    />
                  </Box>

                  {/* Contenido */}
                  <CardContent sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Stack
                      direction="row"
                      sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary', fontWeight: 700,
                          letterSpacing: '0.06em', fontSize: '0.7rem',
                        }}
                      >
                        {product.category.toUpperCase()}
                      </Typography>
                      <Stack direction="row" spacing={0.3} sx={{ alignItems: 'center' }}>
                        <StarIcon sx={{ fontSize: 14, color: '#FFB400' }} />
                        <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary' }}>
                          {product.rating}
                        </Typography>
                      </Stack>
                    </Stack>

                    <Typography
                      variant="subtitle1"
                      onClick={() => setSelectedProduct(product)}
                      sx={{
                        fontWeight: 700,
                        color: 'primary.main',
                        lineHeight: 1.3,
                        mb: 1.5,
                        minHeight: '2.6em',
                        cursor: 'pointer',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        '&:hover': { color: 'secondary.main' },
                      }}
                    >
                      {product.name}
                    </Typography>

                    <Box sx={{ mt: 'auto' }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline', mb: 0.5 }}>
                        <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800, fontSize: '1.15rem' }}>
                          {product.price == null ? 'Precio por confirmar' : `$${product.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        </Typography>
                        {product.price != null && <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'secondary.main' }}>USD</Typography>}
                      </Stack>
                    </Box>
                  </CardContent>

                  {/* Acciones */}
                  <CardActions sx={{ p: 2, pt: 0, gap: 1 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => setSelectedProduct(product)}
                      sx={{ py: 1, fontWeight: 700, borderRadius: 2, flexShrink: 0 }}
                    >
                      Detalle
                    </Button>
                    <Button
                      fullWidth
                      variant="contained"
                      color="secondary"
                      size="small"
                      startIcon={<ShoppingCartIcon sx={{ fontSize: 18 }} />}
                      sx={{
                        py: 1, fontWeight: 800, borderRadius: 2,
                        fontSize: '0.78rem', whiteSpace: 'nowrap',
                      }}
                      onClick={() => addToCart(product.id)}
                      disabled={product.stock != null && product.stock <= 0}
                    >
                      {(() => {
                        if (product.stock != null && product.stock <= 0) return 'Agotado';
                        const qty = cart.find((e) => e.productId === product.id)?.qty ?? 0;
                        return qty > 0 ? `En orden (${qty})` : 'Agregar';
                      })()}
                    </Button>
                  </CardActions>
                </Card>
              ))}
            </Box>
          )}
        </Box>
      </Box>

      {/* ═══ Drawer de filtros en móvil ═══ */}
      <Drawer
        anchor="left"
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        slotProps={{ paper: { sx: { width: 300, p: 3, borderRadius: '0 16px 16px 0' } } }}
      >
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
        >
          <Typography variant="h6" sx={{ fontWeight: 800 }}>Filtros</Typography>
          <IconButton onClick={() => setFiltersOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </Stack>
        <FiltersContent
          categories={categories} setCategories={setCategories}
          brands={brands} setBrands={setBrands}
          categoriesList={categoriesList} brandsList={brandsList} maxPrice={maxPrice}
          priceRange={priceRange} setPriceRange={setPriceRange}
          onClear={clearFilters}
        />
        <Button
          variant="contained"
          color="secondary"
          fullWidth
          onClick={() => setFiltersOpen(false)}
          sx={{ mt: 3, py: 1.2, fontWeight: 800 }}
        >
          Ver {filtered.length} productos
        </Button>
      </Drawer>

      <ProductDetailDialog
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </Container>
  );
}
