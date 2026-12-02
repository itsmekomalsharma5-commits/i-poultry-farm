import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product, QualityVariant } from '../types';
import { resolveImageUrl } from '../utils/formatters';

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addToCart: (
    product: Product,
    variant: QualityVariant,
    quantity: number,
    purchaseMode?: 'unit' | 'tray'
  ) => void;
  updateQuantity: (productId: string, qualityVariantId: string, purchaseMode: 'unit' | 'tray', quantity: number) => void;
  removeFromCart: (productId: string, qualityVariantId: string, purchaseMode: 'unit' | 'tray') => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('gf_cart');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('gf_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (
    product: Product,
    variant: QualityVariant,
    quantity: number,
    purchaseMode: 'unit' | 'tray' = 'unit'
  ) => {
    const unitPrice =
      purchaseMode === 'tray'
        ? variant.trayPrice ?? variant.price * (product.trayQuantity || 30)
        : variant.price;

    const maxQty =
      purchaseMode === 'tray' && product.categorySlug === 'eggs' && product.unit === 'per egg'
        ? Math.floor(variant.stock / (product.trayQuantity || 30))
        : variant.stock;

    setItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === product._id &&
          i.qualityVariantId === variant._id &&
          i.purchaseMode === purchaseMode
      );
      if (idx > -1) {
        const next = [...prev];
        const newQty = Math.min(maxQty || 999, next[idx].quantity + quantity);
        next[idx] = { ...next[idx], quantity: Math.max(1, newQty), maxStock: maxQty };
        return next;
      }
      return [
        ...prev,
        {
          productId: product._id,
          productName: product.name,
          slug: product.slug,
          categorySlug: product.categorySlug,
          qualityVariantId: variant._id,
          qualityName: variant.qualityName,
          qualityBadge: variant.qualityBadge,
          unit: purchaseMode === 'tray' ? 'per tray' : product.unit,
          purchaseMode,
          trayQuantity: product.trayQuantity,
          unitPrice,
          quantity: Math.max(1, Math.min(maxQty || 999, quantity)),
          maxStock: maxQty,
          image: resolveImageUrl(product.images?.[0]?.url),
        },
      ];
    });
  };

  const updateQuantity = (
    productId: string,
    qualityVariantId: string,
    purchaseMode: 'unit' | 'tray',
    quantity: number
  ) => {
    if (quantity <= 0) {
      removeFromCart(productId, qualityVariantId, purchaseMode);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId &&
        item.qualityVariantId === qualityVariantId &&
        item.purchaseMode === purchaseMode
          ? { ...item, quantity: Math.min(item.maxStock || 999, quantity) }
          : item
      )
    );
  };

  const removeFromCart = (
    productId: string,
    qualityVariantId: string,
    purchaseMode: 'unit' | 'tray'
  ) => {
    setItems((prev) =>
      prev.filter(
        (i) =>
          !(
            i.productId === productId &&
            i.qualityVariantId === qualityVariantId &&
            i.purchaseMode === purchaseMode
          )
      )
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, totalItems, subtotal, addToCart, updateQuantity, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};

