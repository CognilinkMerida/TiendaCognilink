import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase, supabaseConfigError } from '../lib/supabase.ts';
import { ENTREPRENEUR_PRODUCTS } from '../data/catalog.ts';
import { getFreeShippingStatus } from '../lib/whatsapp.ts';
import type { FreeShippingStatus } from '../lib/whatsapp.ts';
import { fetchLatestBcvRate, readCachedBcvRate, startBcvAutoUpdater } from '../lib/bcv.ts';
import type { BcvRate } from '../lib/bcv.ts';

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

export type CartEntry = { productId: string; qty: number };

export type CartNoticeKind = 'added' | 'stock_limit' | 'out_of_stock';

export type CartNotice = {
  eventId: number;
  open: boolean;
  kind: CartNoticeKind;
  product: Product;
  itemQty: number;
};

export type CartTotals = {
  totalItems: number;
  confirmedSubtotal: number;
  confirmedSubtotalBs: number | null;
  hasPendingPrices: boolean;
  freeShipping: FreeShippingStatus;
};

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
  cartTotals: CartTotals;
  cartNotice: CartNotice | null;
  lastAddedId: number;
  bcvRate: BcvRate | null;
  bcvRefreshing: boolean;
  refreshBcvRate: () => Promise<void>;
  favorites: string[];
  addToCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  dismissCartNotice: () => void;
  toggleFavorite: (productId: string) => void;
  clearCart: () => void;
  clearFavorites: () => void;
};

type CartState = {
  cart: CartEntry[];
  notice: CartNotice | null;
  lastAddedId: number;
};

type CartAction =
  | { type: 'ADD'; productId: string; products: Product[]; eventId: number }
  | { type: 'UPDATE_QTY'; productId: string; quantity: number; products: Product[] }
  | { type: 'REMOVE'; productId: string }
  | { type: 'CLEAR' }
  | { type: 'DISMISS_NOTICE' };

const ShopContext = createContext<ShopContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function initCartState(): CartState {
  return {
    cart: readStorage<CartEntry[]>('cognilink-cart', []),
    notice: null,
    lastAddedId: 0,
  };
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD': {
      const product = action.products.find((item) => item.id === action.productId);
      if (!product) return state;

      const existing = state.cart.find((entry) => entry.productId === action.productId);
      if (product.stock != null && product.stock < 1) {
        return {
          ...state,
          notice: {
            eventId: action.eventId,
            open: true,
            kind: 'out_of_stock',
            product,
            itemQty: existing?.qty ?? 0,
          },
        };
      }

      if (existing && product.stock != null && existing.qty >= product.stock) {
        return {
          ...state,
          notice: {
            eventId: action.eventId,
            open: true,
            kind: 'stock_limit',
            product,
            itemQty: existing.qty,
          },
        };
      }

      const nextQty = existing ? existing.qty + 1 : 1;
      const nextCart = existing
        ? state.cart.map((entry) => entry.productId === action.productId ? { ...entry, qty: nextQty } : entry)
        : [...state.cart, { productId: action.productId, qty: 1 }];

      return {
        cart: nextCart,
        lastAddedId: action.eventId,
        notice: {
          eventId: action.eventId,
          open: true,
          kind: 'added',
          product,
          itemQty: nextQty,
        },
      };
    }

    case 'UPDATE_QTY': {
      const product = action.products.find((item) => item.id === action.productId);
      const capped = product?.stock != null ? Math.min(action.quantity, product.stock) : action.quantity;
      return {
        ...state,
        cart: state.cart
          .map((entry) => entry.productId === action.productId ? { ...entry, qty: capped } : entry)
          .filter((entry) => entry.qty > 0),
      };
    }

    case 'REMOVE':
      return {
        ...state,
        cart: state.cart.filter((entry) => entry.productId !== action.productId),
      };

    case 'CLEAR':
      return {
        ...state,
        cart: [],
        notice: state.notice ? { ...state.notice, open: false } : null,
      };

    case 'DISMISS_NOTICE':
      return state.notice
        ? { ...state, notice: { ...state.notice, open: false } }
        : state;
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(ENTREPRENEUR_PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingLocalCatalog, setUsingLocalCatalog] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [{ cart, notice, lastAddedId }, dispatch] = useReducer(cartReducer, undefined, initCartState);
  const [favorites, setFavorites] = useState<string[]>(() => readStorage('cognilink-favorites', []));
  const [bcvRate, setBcvRate] = useState<BcvRate | null>(() => readCachedBcvRate());
  const [bcvRefreshing, setBcvRefreshing] = useState(false);
  const noticeIdRef = useRef(0);

  useEffect(() => startBcvAutoUpdater((rate) => setBcvRate(rate)), []);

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

  const cartTotals = useMemo<CartTotals>(() => {
    let totalItems = 0;
    let confirmedSubtotal = 0;
    let hasPendingPrices = false;

    for (const entry of cart) {
      const product = products.find((item) => item.id === entry.productId);
      if (!product) continue;
      totalItems += entry.qty;
      if (product.price == null) {
        hasPendingPrices = true;
      } else {
        confirmedSubtotal += product.price * entry.qty;
      }
    }

    return {
      totalItems,
      confirmedSubtotal,
      confirmedSubtotalBs: bcvRate ? confirmedSubtotal * bcvRate.valor : null,
      hasPendingPrices,
      freeShipping: getFreeShippingStatus(confirmedSubtotal),
    };
  }, [cart, products, bcvRate]);

  const refreshBcvRate = useCallback(async () => {
    setBcvRefreshing(true);
    try {
      const rate = await fetchLatestBcvRate();
      if (rate) setBcvRate(rate);
    } finally {
      setBcvRefreshing(false);
    }
  }, []);

  const addToCart = useCallback((productId: string) => {
    noticeIdRef.current += 1;
    dispatch({ type: 'ADD', productId, products, eventId: noticeIdRef.current });
  }, [products]);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QTY', productId, quantity, products });
  }, [products]);

  const removeFromCart = useCallback((productId: string) => {
    dispatch({ type: 'REMOVE', productId });
  }, []);

  const dismissCartNotice = useCallback(() => {
    dispatch({ type: 'DISMISS_NOTICE' });
  }, []);

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites((current) => current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId]);
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR' });
  }, []);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
  }, []);

  const value = useMemo<ShopContextValue>(() => ({
    products,
    loading,
    error,
    usingLocalCatalog,
    searchQuery,
    setSearchQuery,
    cart,
    cartTotals,
    cartNotice: notice,
    lastAddedId,
    bcvRate,
    bcvRefreshing,
    refreshBcvRate,
    favorites,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    dismissCartNotice,
    toggleFavorite,
    clearCart,
    clearFavorites,
  }), [
    products,
    loading,
    error,
    usingLocalCatalog,
    searchQuery,
    cart,
    cartTotals,
    notice,
    lastAddedId,
    bcvRate,
    bcvRefreshing,
    refreshBcvRate,
    favorites,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    dismissCartNotice,
    toggleFavorite,
    clearCart,
    clearFavorites,
  ]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop debe usarse dentro de ShopProvider');
  return context;
}
