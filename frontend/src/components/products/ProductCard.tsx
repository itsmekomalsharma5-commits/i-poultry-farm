import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  CalendarClock,
  Zap,
  Scale,
  Check,
  AlertCircle,
} from 'lucide-react';
import type { Product, QualityVariant } from '../../types';
import { formatCurrency, getCategoryLabel, resolveImageUrl } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { QuantitySelector } from '../common/QuantitySelector';

interface ProductCardProps {
  product: Product;
  isCompared?: boolean;
  onToggleCompare?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isCompared = false,
  onToggleCompare,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.qualityVariants[0]?._id || ''
  );
  const [purchaseMode, setPurchaseMode] = useState<'unit' | 'tray'>('unit');
  const [quantity, setQuantity] = useState<number>(1);

  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const variant: QualityVariant | undefined =
    product.qualityVariants.find((v) => v._id === selectedVariantId) || product.qualityVariants[0];

  if (!variant) return null;

  const isEggsWithTray =
    product.categorySlug === 'eggs' && product.unit === 'per egg' && Boolean(variant.trayPrice);

  const activePrice =
    isEggsWithTray && purchaseMode === 'tray'
      ? variant.trayPrice ?? variant.price * (product.trayQuantity || 30)
      : variant.price;

  const activeUnit = isEggsWithTray && purchaseMode === 'tray' ? 'per tray' : product.unit;

  const inStock = variant.isAvailable && variant.stock > 0;
  const isLowStock = inStock && variant.stock <= (variant.lowStockThreshold || 15);
  const maxOrderQty =
    isEggsWithTray && purchaseMode === 'tray'
      ? Math.floor(variant.stock / (product.trayQuantity || 30))
      : variant.stock;

  const handleAdd = () => {
    if (!inStock || maxOrderQty < 1) {
      showToast('Currently out of immediate stock. Use Book Now to reserve a future batch!', 'info');
      return;
    }
    addToCart(product, variant, quantity, isEggsWithTray ? purchaseMode : 'unit');
    showToast(`Added ${quantity} × ${product.name} (${variant.qualityName}) to cart`, 'success');
  };

  const handleBuyNow = () => {
    if (!inStock || maxOrderQty < 1) return;
    addToCart(product, variant, quantity, isEggsWithTray ? purchaseMode : 'unit');
    navigate('/checkout');
  };

  const handleBookNow = () => {
    navigate(`/advance-booking?productId=${product._id}&variantId=${variant._id}`);
  };

  return (
    <div className="group bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/90 dark:border-stone-800 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col">
      {/* Image */}
      <div className="relative h-52 overflow-hidden bg-stone-100 dark:bg-stone-800">
        <Link to={`/products/${product.slug}`}>
          <img
            src={resolveImageUrl(product.images?.[0]?.url)}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-900/90 text-amber-300 backdrop-blur-xs">
            {variant.qualityBadge || variant.qualityName}
          </span>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 dark:bg-stone-900/90 text-stone-700 dark:text-stone-200">
            {getCategoryLabel(product.categorySlug)}
          </span>
        </div>

        {onToggleCompare && (
          <button
            type="button"
            onClick={() => onToggleCompare(product)}
            className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-colors backdrop-blur-xs ${
              isCompared
                ? 'bg-amber-400 text-stone-950 shadow-sm'
                : 'bg-white/90 dark:bg-stone-900/90 text-stone-700 dark:text-stone-200 hover:bg-amber-100'
            }`}
          >
            {isCompared ? <Check className="w-3 h-3" /> : <Scale className="w-3 h-3" />}
            {isCompared ? 'Comparing' : 'Compare'}
          </button>
        )}

        {/* Stock overlay pill */}
        <div className="absolute bottom-3 left-3">
          {inStock ? (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                isLowStock
                  ? 'bg-amber-100/95 text-amber-900'
                  : 'bg-emerald-100/95 text-emerald-900'
              }`}
            >
              {isLowStock ? `Low Stock (${variant.stock} left)` : `In Stock (${variant.stock})`}
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-100/95 text-red-900 inline-flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Out of Stock {variant.allowAdvanceBooking ? '• Pre-Book Open' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col gap-3">
        <div>
          <Link
            to={`/products/${product.slug}`}
            className="font-display font-bold text-lg text-stone-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 line-clamp-1">
            {product.breedOrType || product.brand || product.shortDescription}
          </p>
        </div>

        {/* Category quick specs */}
        <div className="flex flex-wrap gap-1.5 text-[11px] text-stone-600 dark:text-stone-300">
          {variant.weight && (
            <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800">
              {variant.weight}
            </span>
          )}
          {product.age && (
            <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800">
              Age: {product.age}
            </span>
          )}
          {product.feedStage && (
            <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
              {product.feedStage} • {product.feedType}
            </span>
          )}
        </div>

        {/* Quality Selector */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-1">
            Quality Grade
          </label>
          <select
            value={variant._id}
            onChange={(e) => {
              setSelectedVariantId(e.target.value);
              setQuantity(1);
            }}
            className="w-full px-3 py-1.5 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {product.qualityVariants.map((v) => (
              <option key={v._id} value={v._id}>
                {v.qualityName} — {formatCurrency(v.price)} ({v.stock > 0 ? `${v.stock} avail` : 'Pre-Book'})
              </option>
            ))}
          </select>
        </div>

        {/* Egg Unit vs Tray Toggle */}
        {isEggsWithTray && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs">
            <button
              type="button"
              onClick={() => {
                setPurchaseMode('unit');
                setQuantity(1);
              }}
              className={`py-1 rounded-lg font-semibold transition-colors ${
                purchaseMode === 'unit'
                  ? 'bg-white dark:bg-stone-700 text-emerald-800 dark:text-emerald-300 shadow-xs'
                  : 'text-stone-500'
              }`}
            >
              Per Egg ({formatCurrency(variant.price)})
            </button>
            <button
              type="button"
              onClick={() => {
                setPurchaseMode('tray');
                setQuantity(1);
              }}
              className={`py-1 rounded-lg font-semibold transition-colors ${
                purchaseMode === 'tray'
                  ? 'bg-white dark:bg-stone-700 text-emerald-800 dark:text-emerald-300 shadow-xs'
                  : 'text-stone-500'
              }`}
            >
              Tray/{product.trayQuantity || 30} ({formatCurrency(variant.trayPrice)})
            </button>
          </div>
        )}

        {/* Price + Qty */}
        <div className="mt-auto pt-2 flex items-center justify-between gap-2 border-t border-stone-100 dark:border-stone-800">
          <div>
            <span className="font-display font-extrabold text-xl text-emerald-800 dark:text-emerald-400">
              {formatCurrency(activePrice)}
            </span>
            <span className="text-xs text-stone-500 dark:text-stone-400 ml-1">{activeUnit}</span>
          </div>
          {inStock && maxOrderQty > 0 && (
            <QuantitySelector
              size="sm"
              value={quantity}
              max={maxOrderQty}
              onChange={setQuantity}
            />
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={handleAdd}
            disabled={!inStock || maxOrderQty < 1}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-200 disabled:text-stone-400 dark:disabled:bg-stone-800 text-white transition-colors"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add to Cart
          </button>
          {inStock && maxOrderQty > 0 ? (
            <button
              type="button"
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-400 hover:bg-amber-500 text-stone-950 transition-colors"
            >
              <Zap className="w-3.5 h-3.5" />
              Buy Now
            </button>
          ) : (
            <button
              type="button"
              onClick={handleBookNow}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-400 hover:bg-amber-500 text-stone-950 transition-colors"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              Book Now
            </button>
          )}
        </div>
        {inStock && (
          <button
            type="button"
            onClick={handleBookNow}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
          >
            <CalendarClock className="w-3.5 h-3.5" />
            Book in Advance for Future Date
          </button>
        )}
      </div>
    </div>
  );
};

