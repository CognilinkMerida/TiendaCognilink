import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase, supabaseConfigError } from '../lib/supabase.ts';
import { ENTREPRENEUR_PRODUCTS } from '../data/catalog.ts';

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  brand: string;
  price: number | null;
  oldPrice: number | null;
  rating: number;
  reviews: number;
  image: string;
  stock: number | null;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  badge?: string;
};

type CartEntry = { productId: string; qty: number };
type ProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string | null;
  brand: string | null;
  price: number | string | null;
  compare_at_price: number | string | null;
  image_url: string | null;
  rating: number | null;
  review_count: number | null;
  stock: number | null;
  is_featured: boolean | null;
  is_bestseller: boolean | null;
  is_new: boolean | null;
};
type ShopContextValue = {
  products: Product[];
  loading: boolean;
  error: string | null;
  usingLocalCatalog: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  cart: CartEntry[];
  favorites: string[];
  addToCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  toggleFavorite: (productId: string) => void;
  clearCart: () => void;
  clearFavorites: () => void;
};

const ShopContext = createContext<ShopContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(ENTREPRENEUR_PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingLocalCatalog, setUsingLocalCatalog] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartEntry[]>(() => readStorage('cognilink-cart', []));
  const [favorites, setFavorites] = useState<string[]>(() => readStorage('cognilink-favorites', []));

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      if (!supabase) {
        if (supabaseConfigError) {
          console.info(`Usando catálogo local (${supabaseConfigError})`);
        }
        setProducts(ENTREPRENEUR_PRODUCTS);
        setUsingLocalCatalog(true);
        setError(null);
        setLoading(false);
        return;
      }

      try {
        const { data, error: queryError } = await supabase
          .from('products')
          .select('id, name, slug, description, category, brand, price, compare_at_price, image_url, rating, review_count, stock, is_featured, is_bestseller, is_new')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (cancelled) return;

        if (queryError) {
          console.warn('Supabase no disponible; cargando catálogo local de Entrepreneur:', queryError.message);
          setProducts(ENTREPRENEUR_PRODUCTS);
          setUsingLocalCatalog(true);
          setError(null);
        } else {
          const rows = (data ?? []) as ProductRow[];
          if (rows.length === 0) {
            setProducts(ENTREPRENEUR_PRODUCTS);
            setUsingLocalCatalog(true);
          } else {
            setProducts(rows.map((row) => {
              const product: Product = {
                id: row.id,
                name: row.name,
                slug: row.slug,
                description: row.description ?? '',
                category: row.category ?? 'General',
                brand: row.brand ?? '',
                price: row.price == null ? null : Number(row.price),
                oldPrice: row.compare_at_price == null ? null : Number(row.compare_at_price),
                rating: Number(row.rating ?? 0),
                reviews: row.review_count ?? 0,
                image: row.image_url
                  ? (row.image_url.startsWith('/') ? `${import.meta.env.BASE_URL}${row.image_url.slice(1)}` : row.image_url)
                  : `${import.meta.env.BASE_URL}product-placeholder.svg`,
                stock: row.stock == null ? null : Number(row.stock),
                isFeatured: row.is_featured ?? false,
                isBestSeller: row.is_bestseller ?? false,
                isNew: row.is_new ?? false,
              };
              product.badge = product.price != null && product.oldPrice && product.oldPrice > product.price
                ? `-${Math.round((1 - product.price / product.oldPrice) * 100)}%`
                : product.isNew ? 'Nuevo' : undefined;
              return product;
            }));
            setUsingLocalCatalog(false);
          }
          setError(null);
        }
      } catch (err) {
        if (cancelled) return;
        console.warn('Error de red al consultar Supabase; usando catálogo local:', err);
        setProducts(ENTREPRENEUR_PRODUCTS);
        setUsingLocalCatalog(true);
        setError(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadProducts();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => localStorage.setItem('cognilink-cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('cognilink-favorites', JSON.stringify(favorites)), [favorites]);

  const value = useMemo<ShopContextValue>(() => ({
    products,
    loading,
    error,
    usingLocalCatalog,
    searchQuery,
    setSearchQuery,
    cart,
    favorites,
    addToCart: (productId) => setCart((current) => {
      const product = products.find((item) => item.id === productId);
      if (!product || (product.stock != null && product.stock < 1)) return current;
      const item = current.find((entry) => entry.productId === productId);
      if (item && product.stock != null && item.qty >= product.stock) return current;
      return item
        ? current.map((entry) => entry.productId === productId ? { ...entry, qty: entry.qty + 1 } : entry)
        : [...current, { productId, qty: 1 }];
    }),
    updateCartQuantity: (productId, quantity) => setCart((current) => {
      const product = products.find((item) => item.id === productId);
      const capped = product?.stock != null ? Math.min(quantity, product.stock) : quantity;
      return current
        .map((entry) => entry.productId === productId ? { ...entry, qty: capped } : entry)
        .filter((entry) => entry.qty > 0);
    }),
    removeFromCart: (productId) => setCart((current) => current.filter((entry) => entry.productId !== productId)),
    toggleFavorite: (productId) => setFavorites((current) => current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId]),
    clearCart: () => setCart([]),
    clearFavorites: () => setFavorites([]),
  }), [products, loading, error, usingLocalCatalog, searchQuery, cart, favorites]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop debe usarse dentro de ShopProvider');
  return context;
}
