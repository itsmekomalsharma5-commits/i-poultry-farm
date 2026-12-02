import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight, Sprout } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency } from '../utils/formatters';
import { QuantitySelector } from '../components/common/QuantitySelector';

export const CartPage: React.FC = () => {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="font-display font-bold text-3xl text-stone-900 dark:text-white">
          Your Farm Basket is Empty
        </h1>
        <p className="text-stone-500 dark:text-stone-400 max-w-md mx-auto text-sm">
          Explore fresh farm eggs, healthy day-old chicks, live birds, and nutritious poultry feed
          or schedule an advance booking.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/shop"
            className="px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm"
          >
            Browse Products
          </Link>
          <Link
            to="/advance-booking"
            className="px-6 py-3 rounded-2xl border border-stone-200 dark:border-stone-700 font-semibold text-sm hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            Book in Advance
          </Link>
        </div>
      </div>
    );
  }

  const qualifiesFreeDelivery = subtotal >= settings.freeDeliveryThreshold;
  const estDelivery = qualifiesFreeDelivery ? 0 : settings.deliveryFee;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display font-extrabold text-3xl text-stone-900 dark:text-white">
          Shopping Cart ({items.length})
        </h1>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-red-600 hover:underline"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.qualityVariantId}-${item.purchaseMode}`}
              className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-xs"
            >
              <img
                src={item.image}
                alt={item.productName}
                className="w-24 h-20 object-cover rounded-xl bg-stone-100 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Link
                  to={`/products/${item.slug}`}
                  className="font-display font-bold text-lg text-stone-900 dark:text-white hover:text-emerald-700"
                >
                  {item.productName}
                </Link>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold mt-0.5">
                  Quality: {item.qualityName}
                </p>
                <p className="text-xs text-stone-500 mt-0.5">
                  {formatCurrency(item.unitPrice)} {item.unit}
                </p>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <QuantitySelector
                  size="sm"
                  value={item.quantity}
                  max={item.maxStock || 999}
                  onChange={(next) =>
                    updateQuantity(item.productId, item.qualityVariantId, item.purchaseMode, next)
                  }
                />
                <div className="text-right min-w-[85px]">
                  <p className="font-display font-bold text-base text-stone-900 dark:text-white">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </p>
                </div>
                <button
                  onClick={() =>
                    removeFromCart(item.productId, item.qualityVariantId, item.purchaseMode)
                  }
                  className="p-2 text-stone-400 hover:text-red-600 transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 h-fit space-y-5 shadow-xs">
          <h2 className="font-display font-bold text-xl text-stone-900 dark:text-white">
            Order Summary
          </h2>

          <div className="space-y-2.5 text-sm border-b border-stone-100 dark:border-stone-800 pb-4">
            <div className="flex justify-between">
              <span className="text-stone-500">Items Subtotal</span>
              <span className="font-semibold">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Estimated Delivery Fee</span>
              <span className="font-semibold">
                {qualifiesFreeDelivery ? 'FREE' : formatCurrency(estDelivery)}
              </span>
            </div>
            {!qualifiesFreeDelivery && (
              <p className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 p-2.5 rounded-xl flex items-center gap-1.5">
                <Sprout className="w-4 h-4 shrink-0" />
                Add {formatCurrency(settings.freeDeliveryThreshold - subtotal)} more for free farm delivery!
              </p>
            )}
          </div>

          <div className="flex justify-between items-baseline">
            <span className="font-semibold text-stone-700 dark:text-stone-200">Estimated Total</span>
            <span className="font-display font-extrabold text-2xl text-emerald-800 dark:text-emerald-400">
              {formatCurrency(subtotal + estDelivery)}
            </span>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

