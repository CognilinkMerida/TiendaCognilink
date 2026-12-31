import { useEffect, useRef, useState } from 'react';
import { Button } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useShop } from '../store/ShopContext';
import type { Product } from '../store/ShopContext';

interface AddToCartButtonProps {
  product: Product;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  idleLabel?: string;
  inCartLabel?: (qty: number) => string;
  sx?: SxProps<Theme>;
}

export default function AddToCartButton({
  product,
  fullWidth = true,
  size = 'small',
  idleLabel = 'Agregar',
  inCartLabel = (qty) => `En orden (${qty})`,
  sx,
}: AddToCartButtonProps) {
  const { addToCart, cart } = useShop();
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const outOfStock = product.stock != null && product.stock <= 0;
  const inCartQty = cart.find((entry) => entry.productId === product.id)?.qty ?? 0;
  const canIncrement = !outOfStock && (product.stock == null || inCartQty < product.stock);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    addToCart(product.id);
    if (!canIncrement) return;

    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      timerRef.current = null;
    }, 1150);
  };

  let icon = <AddShoppingCartIcon sx={{ fontSize: 18 }} />;
  let label = idleLabel;

  if (outOfStock) {
    label = 'Agotado';
  } else if (justAdded) {
    icon = <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />;
    label = size === 'medium' && inCartQty > 0 ? `¡Agregado! (${inCartQty})` : '¡Agregado!';
  } else if (inCartQty > 0) {
    icon = <ShoppingCartIcon sx={{ fontSize: 18 }} />;
    label = inCartLabel(inCartQty);
  }

  return (
    <Button
      fullWidth={fullWidth}
      variant="contained"
      color="secondary"
      size={size}
      startIcon={icon}
      disabled={outOfStock}
      onClick={handleClick}
      sx={[
        {
          px: 1.5,
          py: size === 'small' ? 1 : 1.15,
          minWidth: 0,
          fontWeight: 800,
          borderRadius: 2.2,
          fontSize: size === 'small' ? '0.8rem' : '0.9rem',
          whiteSpace: 'nowrap',
          transition: 'background 0.22s ease, box-shadow 0.22s ease, transform 0.18s ease',
          ...(justAdded && !outOfStock
            ? {
                background: 'linear-gradient(135deg, #00796B 0%, #00B2A9 100%)',
                boxShadow: '0 8px 20px -6px rgba(0, 178, 169, 0.72)',
              }
            : {}),
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {label}
    </Button>
  );
}
