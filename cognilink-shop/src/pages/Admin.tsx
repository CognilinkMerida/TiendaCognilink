import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Checkbox, CircularProgress, Container,
  Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, MenuItem,
  IconButton, InputAdornment, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PointOfSaleOutlinedIcon from '@mui/icons-material/PointOfSaleOutlined';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import { supabase, supabaseConfigError } from '../lib/supabase.ts';

type AdminProduct = {
  id: string;
  sku: string | null;
  name: string;
  slug: string;
  description: string;
  category: string;
  brand: string;
  price: number | null;
  cost_price: number | null;
  compare_at_price: number | null;
  image_url: string;
  stock: number | null;
  units_sold: number | null;
  rating: number;
  review_count: number;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new: boolean;
  is_active: boolean;
};

type Movement = {
  id: string;
  product_id: string;
  movement_type: 'purchase' | 'sale' | 'adjustment';
  quantity_delta: number;
  unit_cost: number;
  unit_sale_price: number | null;
  notes: string;
  created_at: string;
  products: { name: string } | null;
};
type SalesSummary = { sold_units: number; revenue: number; gross_profit: number };

type ProductForm = Omit<AdminProduct, 'id' | 'rating' | 'review_count'>;

const emptyProduct: ProductForm = {
  sku: '', name: '', slug: '', description: '', category: '', brand: '', price: null,
  cost_price: null, compare_at_price: null, image_url: '', stock: null, units_sold: 0,
  is_featured: false, is_bestseller: false, is_new: false, is_active: false,
};

const money = (value: number) => new Intl.NumberFormat('es-VE', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 2,
}).format(value);

function StatCard({ title, value, caption, icon }: { title: string; value: string; caption: string; icon: React.ReactNode }) {
  return (
    <Card elevation={0} sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 700 }}>{title}</Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, mt: 1 }}>{value}</Typography>
            <Typography variant="caption" color="text.secondary">{caption}</Typography>
          </Box>
          <Box sx={{ color: 'secondary.dark', bgcolor: 'rgba(0,178,169,0.1)', p: 1.2, borderRadius: 2, display: 'flex' }}>{icon}</Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function Admin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [session, setSession] = useState<{ user: { id: string; email?: string } } | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [salesSummary, setSalesSummary] = useState<SalesSummary>({ sold_units: 0, revenue: 0, gross_profit: 0 });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [productDialog, setProductDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<ProductForm>(emptyProduct);
  const [movementType, setMovementType] = useState<'purchase' | 'sale' | 'adjustment'>('purchase');
  const [movementProductId, setMovementProductId] = useState('');
  const [movementQuantity, setMovementQuantity] = useState(1);
  const [adjustmentDirection, setAdjustmentDirection] = useState<'increase' | 'decrease'>('increase');
  const [movementCost, setMovementCost] = useState(0);
  const [movementPrice, setMovementPrice] = useState(0);
  const [movementNotes, setMovementNotes] = useState('');

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      setError(supabaseConfigError ?? 'Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY para habilitar el panel.');
      return;
    }
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ? { user: data.session.user } : null);
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ? { user: nextSession.user } : null);
      setAdminChecked(false);
      setAuthorized(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setError('');
    const [productResult, movementResult] = await Promise.all([
      supabase.from('products').select('*').order('name'),
      supabase.from('inventory_movements')
        .select('id, product_id, movement_type, quantity_delta, unit_cost, unit_sale_price, notes, created_at, products(name)')
        .order('created_at', { ascending: false }).limit(150),
    ]);
    const summaryResult = await supabase.rpc('admin_sales_summary');
    if (productResult.error || movementResult.error || summaryResult.error) {
      setError(productResult.error?.message ?? movementResult.error?.message ?? summaryResult.error?.message ?? 'No se pudieron cargar los datos.');
    } else {
      setProducts((productResult.data ?? []) as AdminProduct[]);
      setMovements((movementResult.data ?? []) as unknown as Movement[]);
      setSalesSummary(summaryResult.data?.[0] ?? { sold_units: 0, revenue: 0, gross_profit: 0 });
      if (!movementProductId && productResult.data?.[0]) {
        setMovementProductId(productResult.data[0].id);
        setMovementCost(productResult.data[0].cost_price ?? 0);
        setMovementPrice(productResult.data[0].price ?? 0);
      }
    }
    setLoading(false);
  }, [movementProductId]);

  useEffect(() => {
    if (!session || !supabase) return;
    let cancelled = false;
    void supabase.rpc('is_admin').then(({ data, error: adminError }) => {
      if (cancelled) return;
      if (adminError) setError('No está aplicada la configuración de administración en Supabase. Ejecuta admin-schema.sql.');
      setAuthorized(Boolean(data));
      setAdminChecked(true);
    });
    return () => { cancelled = true; };
  }, [session]);

  useEffect(() => {
    if (authorized) void loadDashboard();
  }, [authorized, loadDashboard]);

  const soldUnits = Number(salesSummary.sold_units);
  const revenue = Number(salesSummary.revenue);
  const grossProfit = Number(salesSummary.gross_profit);
  const stockUnits = products.reduce((sum, product) => sum + (product.stock ?? 0), 0);
  const inventoryValue = products.reduce((sum, product) => sum + (product.stock ?? 0) * (product.cost_price ?? 0), 0);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError('');
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) setError(loginError.message);
    setLoading(false);
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setSession(null);
    setAuthorized(false);
  }

  function openNewProduct() {
    setEditingId(null);
    setProductForm(emptyProduct);
    setProductDialog(true);
  }

  function openEditProduct(product: AdminProduct) {
    setEditingId(product.id);
    setProductForm({
      sku: product.sku,
      name: product.name,
      slug: product.slug,
      description: product.description,
      category: product.category,
      brand: product.brand,
      price: product.price,
      cost_price: product.cost_price,
      compare_at_price: product.compare_at_price,
      image_url: product.image_url,
      stock: product.stock,
      units_sold: product.units_sold,
      is_featured: product.is_featured,
      is_bestseller: product.is_bestseller,
      is_new: product.is_new,
      is_active: product.is_active,
    });
    setProductDialog(true);
  }

  async function saveProduct(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError('');
    const values = {
      ...productForm,
      sku: productForm.sku?.trim() || null,
      slug: productForm.slug.trim() || productForm.name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    };
    const result = editingId
      ? await supabase.from('products').update(values).eq('id', editingId)
      : await supabase.from('products').insert(values);
    if (result.error) setError(result.error.message);
    else {
      setProductDialog(false);
      setNotice(editingId ? 'Producto actualizado.' : 'Producto creado. Completa sus datos y publícalo cuando esté listo.');
      await loadDashboard();
    }
    setLoading(false);
  }

  async function deleteProduct(product: AdminProduct) {
    if (!supabase || !window.confirm(`¿Eliminar “${product.name}”? No se podrá eliminar si tiene movimientos registrados.`)) return;
    const { error: deleteError } = await supabase.from('products').delete().eq('id', product.id);
    if (deleteError) setError(deleteError.message);
    else {
      setNotice('Producto eliminado.');
      await loadDashboard();
    }
  }

  function selectMovementProduct(id: string) {
    setMovementProductId(id);
    const selected = products.find((product) => product.id === id);
    if (selected) {
      setMovementCost(selected.cost_price ?? 0);
      setMovementPrice(selected.price ?? 0);
    }
  }

  async function recordMovement(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !movementProductId || movementQuantity < 1) return;
    const product = products.find((item) => item.id === movementProductId);
    if (!product) return;
    const quantity = movementType === 'sale' || (movementType === 'adjustment' && adjustmentDirection === 'decrease')
      ? -movementQuantity
      : movementQuantity;
    setLoading(true);
    setError('');
    const { error: movementError } = await supabase.from('inventory_movements').insert({
      product_id: product.id,
      movement_type: movementType,
      quantity_delta: quantity,
      unit_cost: movementType === 'purchase' ? movementCost : product.cost_price ?? 0,
      unit_sale_price: movementType === 'sale' ? movementPrice : null,
      notes: movementNotes.trim(),
    });
    if (movementError) setError(movementError.message);
    else {
      setNotice(movementType === 'sale' ? 'Venta registrada y existencias actualizadas.' : 'Movimiento registrado y existencias actualizadas.');
      setMovementNotes('');
      await loadDashboard();
    }
    setLoading(false);
  }

  if (!authReady || (session && !adminChecked)) {
    return <Container sx={{ py: 10, display: 'grid', placeItems: 'center' }}><CircularProgress color="secondary" /></Container>;
  }

  if (session && !authorized) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 5, md: 10 } }}>
        <Paper sx={{ p: { xs: 3, sm: 5 } }}>
          <Typography variant="overline" color="secondary.dark" sx={{ fontWeight: 800 }}>ACCESO RESTRINGIDO</Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Esta cuenta no es administradora</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>Asigna este usuario en public.admin_users desde SQL Editor para habilitar el panel.</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Button variant="outlined" onClick={signOut}>Cerrar sesión</Button>
        </Paper>
      </Container>
    );
  }

  if (!session) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 5, md: 10 } }}>
        <Paper component="form" onSubmit={signIn} sx={{ p: { xs: 3, sm: 5 } }}>
          <Typography variant="overline" color="secondary.dark" sx={{ fontWeight: 800 }}>COGNILINK · PRIVADO</Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Administración</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>Inicia sesión con la cuenta autorizada para administrar la tienda.</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Stack spacing={2}>
            <TextField label="Correo" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required fullWidth />
          <TextField
            label="Contraseña"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            fullWidth
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      onClick={() => setShowPassword((visible) => !visible)}
                      onMouseDown={(event) => event.preventDefault()}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
            <Button type="submit" variant="contained" color="secondary" size="large" disabled={loading}>Iniciar sesión</Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, md: 4 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, mb: 3 }}>
        <Box>
          <Typography variant="overline" color="secondary.dark" sx={{ fontWeight: 800 }}>PANEL PRIVADO</Typography>
          <Typography variant="h3" sx={{ fontWeight: 800 }}>Inventario y ventas</Typography>
          <Typography color="text.secondary">Sesión: {session.user.email}</Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={openNewProduct}>Nuevo producto</Button>
          <Button variant="text" onClick={signOut}>Cerrar sesión</Button>
        </Stack>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        <StatCard title="Unidades en inventario" value={stockUnits.toLocaleString('es-VE')} caption={`${products.length} productos`} icon={<Inventory2OutlinedIcon />} />
        <StatCard title="Valor del inventario" value={money(inventoryValue)} caption="Costo actual × existencias" icon={<AttachMoneyOutlinedIcon />} />
        <StatCard title="Ingresos estimados" value={money(revenue)} caption={`${soldUnits} unidades cargadas como vendidas`} icon={<PointOfSaleOutlinedIcon />} />
        <StatCard title="Ganancia estimada" value={money(grossProfit)} caption="Unidades vendidas × margen actual" icon={<TrendingUpOutlinedIcon />} />
      </Box>

      <Paper sx={{ mb: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box><Typography variant="h6" sx={{ fontWeight: 800 }}>Inventario</Typography><Typography variant="body2" color="text.secondary">Edita el catálogo y carga los datos de tu panel de Mercado Libre</Typography></Box>
          {loading && <CircularProgress size={22} color="secondary" />}
        </Box>
        <TableContainer sx={{ maxHeight: 520 }}>
          <Table stickyHeader size="small">
            <TableHead><TableRow>{['Producto', 'Categoría', 'Existencias', 'Vendidos', 'Costo', 'Precio', 'Margen / unidad', 'Acciones'].map((label) => <TableCell key={label} sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>{label}</TableCell>)}</TableRow></TableHead>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id} hover>
                  <TableCell><Typography sx={{ fontWeight: 700 }}>{product.name}</Typography><Typography variant="caption" color={product.is_active ? 'success.dark' : 'text.secondary'}>{product.sku || product.slug} · {product.is_active ? 'Publicado' : 'Borrador'}</Typography></TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell sx={{ color: product.stock != null && product.stock < 5 ? 'error.main' : 'inherit', fontWeight: 700 }}>{product.stock ?? 'Sin cargar'}</TableCell>
                  <TableCell>{product.units_sold == null ? 'Sin cargar' : product.units_sold}</TableCell>
                  <TableCell>{product.cost_price == null ? 'Sin cargar' : money(product.cost_price)}</TableCell>
                  <TableCell>{product.price == null ? 'Sin cargar' : money(product.price)}</TableCell>
                  <TableCell sx={{ color: product.price != null && product.cost_price != null && product.price >= product.cost_price ? 'success.dark' : 'error.main', fontWeight: 700 }}>{product.price == null || product.cost_price == null ? '—' : money(product.price - product.cost_price)}</TableCell>
                  <TableCell><Stack direction="row" spacing={0.5}><Button size="small" onClick={() => openEditProduct(product)}>Editar</Button><Button size="small" color="error" onClick={() => void deleteProduct(product)}>Eliminar</Button></Stack></TableCell>
                </TableRow>
              ))}
              {!products.length && !loading && <TableRow><TableCell colSpan={8} align="center" sx={{ py: 5, color: 'text.secondary' }}>Todavía no hay productos. Crea uno y carga su inventario desde aquí.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(320px, 0.85fr) minmax(0, 1.5fr)' }, gap: 3, alignItems: 'start' }}>
        <Paper component="form" onSubmit={recordMovement} sx={{ p: 2.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>Registrar movimiento</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Cada movimiento actualiza las existencias; las ventas también aumentan el contador de vendidos.</Typography>
          {!products.length ? <Alert severity="info">Crea un producto antes de registrar movimientos.</Alert> : (
            <Stack spacing={2}>
              <TextField select label="Producto" value={movementProductId} onChange={(event) => selectMovementProduct(event.target.value)} fullWidth>
                {products.map((product) => <MenuItem key={product.id} value={product.id}>{product.name} · stock {product.stock}</MenuItem>)}
              </TextField>
              <TextField select label="Tipo de movimiento" value={movementType} onChange={(event) => setMovementType(event.target.value as typeof movementType)} fullWidth>
                <MenuItem value="purchase">Compra / ingreso</MenuItem><MenuItem value="sale">Venta registrada</MenuItem><MenuItem value="adjustment">Ajuste de inventario</MenuItem>
              </TextField>
              {movementType === 'adjustment' && <TextField select label="Acción" value={adjustmentDirection} onChange={(event) => setAdjustmentDirection(event.target.value as typeof adjustmentDirection)}><MenuItem value="increase">Aumentar existencias</MenuItem><MenuItem value="decrease">Disminuir existencias</MenuItem></TextField>}
              <TextField label="Unidades" type="number" value={movementQuantity} onChange={(event) => setMovementQuantity(Math.max(1, Number(event.target.value)))} slotProps={{ htmlInput: { min: 1, step: 1 } }} required />
              {movementType === 'purchase' && <TextField label="Costo por unidad (USD)" type="number" value={movementCost} onChange={(event) => setMovementCost(Number(event.target.value))} slotProps={{ htmlInput: { min: 0, step: '0.01' } }} required />}
              {movementType === 'sale' && <TextField label="Precio de venta por unidad (USD)" type="number" value={movementPrice} onChange={(event) => setMovementPrice(Number(event.target.value))} slotProps={{ htmlInput: { min: 0, step: '0.01' } }} required />}
              <TextField label="Nota (opcional)" value={movementNotes} onChange={(event) => setMovementNotes(event.target.value)} multiline minRows={2} />
              <Button type="submit" variant="contained" color="secondary" disabled={loading || !movementProductId}>Guardar movimiento</Button>
            </Stack>
          )}
        </Paper>

        <Paper sx={{ overflow: 'hidden' }}>
          <Box sx={{ p: 2.5 }}><Typography variant="h6" sx={{ fontWeight: 800 }}>Movimientos recientes</Typography><Typography variant="body2" color="text.secondary">Hasta 150 compras, ventas y ajustes registrados</Typography></Box>
          <TableContainer sx={{ maxHeight: 430 }}>
            <Table stickyHeader size="small">
              <TableHead><TableRow>{['Fecha', 'Producto', 'Movimiento', 'Unidades', 'Costo unitario', 'Venta unitaria', 'Nota'].map((label) => <TableCell key={label} sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>{label}</TableCell>)}</TableRow></TableHead>
              <TableBody>
                {movements.map((movement) => <TableRow key={movement.id}>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{new Date(movement.created_at).toLocaleDateString('es-VE')}</TableCell>
                  <TableCell>{movement.products?.name ?? 'Producto eliminado'}</TableCell>
                  <TableCell>{movement.movement_type === 'purchase' ? 'Compra' : movement.movement_type === 'sale' ? 'Venta' : 'Ajuste'}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: movement.quantity_delta > 0 ? 'success.dark' : 'error.main' }}>{movement.quantity_delta > 0 ? '+' : ''}{movement.quantity_delta}</TableCell>
                  <TableCell>{money(movement.unit_cost)}</TableCell>
                  <TableCell>{movement.unit_sale_price == null ? '—' : money(movement.unit_sale_price)}</TableCell>
                  <TableCell>{movement.notes || '—'}</TableCell>
                </TableRow>)}
                {!movements.length && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>Aún no hay movimientos.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>

      <Dialog open={productDialog} onClose={() => setProductDialog(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={saveProduct}>
          <DialogTitle>{editingId ? 'Editar producto' : 'Nuevo producto'}</DialogTitle>
          <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
            <TextField label="Nombre" value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} required fullWidth />
            <TextField label="SKU (opcional)" value={productForm.sku ?? ''} onChange={(event) => setProductForm({ ...productForm, sku: event.target.value || null })} fullWidth />
            <TextField label="Slug (URL)" value={productForm.slug} onChange={(event) => setProductForm({ ...productForm, slug: event.target.value })} helperText="Se genera automáticamente si lo dejas vacío." fullWidth />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField label="Categoría" value={productForm.category} onChange={(event) => setProductForm({ ...productForm, category: event.target.value })} required fullWidth />
              <TextField label="Marca" value={productForm.brand} onChange={(event) => setProductForm({ ...productForm, brand: event.target.value })} fullWidth />
            </Stack>
            <TextField label="Descripción" value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} multiline minRows={3} fullWidth />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField label="Existencias" type="number" value={productForm.stock ?? ''} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value === '' ? null : Math.max(0, Number(event.target.value)) })} slotProps={{ htmlInput: { min: 0, step: 1 } }} helperText="Déjalo vacío si aún no conoces el stock." fullWidth />
              <TextField label="Vendidos (Mercado Libre)" type="number" value={productForm.units_sold ?? ''} onChange={(event) => setProductForm({ ...productForm, units_sold: event.target.value === '' ? null : Math.max(0, Number(event.target.value)) })} slotProps={{ htmlInput: { min: 0, step: 1 } }} helperText="Déjalo vacío si aún no tienes el dato." fullWidth />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField label="Costo unitario (USD)" type="number" value={productForm.cost_price ?? ''} onChange={(event) => setProductForm({ ...productForm, cost_price: event.target.value === '' ? null : Math.max(0, Number(event.target.value)) })} slotProps={{ htmlInput: { min: 0, step: '0.01' } }} helperText="Costo pagado por unidad." fullWidth />
              <TextField label="Precio de venta (USD)" type="number" value={productForm.price ?? ''} onChange={(event) => setProductForm({ ...productForm, price: event.target.value === '' ? null : Math.max(0, Number(event.target.value)) })} slotProps={{ htmlInput: { min: 0, step: '0.01' } }} helperText="El precio público para la tienda." fullWidth />
            </Stack>
            <TextField label="Precio anterior (opcional)" type="number" value={productForm.compare_at_price ?? ''} onChange={(event) => setProductForm({ ...productForm, compare_at_price: event.target.value ? Number(event.target.value) : null })} slotProps={{ htmlInput: { min: 0, step: '0.01' } }} fullWidth />
            <TextField label="URL pública de imagen" value={productForm.image_url} onChange={(event) => setProductForm({ ...productForm, image_url: event.target.value })} fullWidth />
            <FormControlLabel control={<Checkbox checked={productForm.is_active} onChange={(event) => setProductForm({ ...productForm, is_active: event.target.checked })} />} label="Visible en la tienda" />
            {productForm.is_active && (productForm.price == null || productForm.stock == null) && <Typography variant="caption" color="text.secondary">Se mostrará en el catálogo como dato pendiente y no se podrá agregar al carrito hasta completar precio y existencias.</Typography>}
            <FormControlLabel control={<Checkbox checked={productForm.is_featured} onChange={(event) => setProductForm({ ...productForm, is_featured: event.target.checked })} />} label="Producto destacado" />
            <FormControlLabel control={<Checkbox checked={productForm.is_bestseller} onChange={(event) => setProductForm({ ...productForm, is_bestseller: event.target.checked })} />} label="Más vendido" />
            <FormControlLabel control={<Checkbox checked={productForm.is_new} onChange={(event) => setProductForm({ ...productForm, is_new: event.target.checked })} />} label="Novedad" />
          </Stack></DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}><Button onClick={() => setProductDialog(false)}>Cancelar</Button><Button type="submit" variant="contained" disabled={loading}>Guardar</Button></DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
}
