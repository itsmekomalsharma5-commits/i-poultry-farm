import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  CalendarClock,
  MessageCircle,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { productApi } from '../api/productApi';
import type { Product, QualityVariant } from '../types';
import { formatCurrency, getCategoryLabel, resolveImageUrl } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { QuantitySelector } from '../components/common/QuantitySelector';

export const ProductDetailsPage: React.FC = () => {
  const { idOrSlug } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [purchaseMode, setPurchaseMode] = useState<'unit' | 'tray'>('unit');
  const [quantity, setQuantity] = useState(1);

  const { addToCart } = useCart();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!idOrSlug) return;
    setLoading(true);
    productApi
      .getProduct(idOrSlug)
      .then((res) => {
        setProduct(res.product);
        if (res.product.qualityVariants[0]) {
          setSelectedVariantId(res.product.qualityVariants[0]._id);
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [idOrSlug]);

  if (loading) return <LoadingSpinner />;
  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display font-bold text-2xl">Product Not Found</h2>
        <Link to="/shop" className="inline-block px-5 py-2.5 rounded-xl bg-emerald-700 text-white font-semibold">
          Back to Shop
        </Link>
      </div>
    );
  }

  const variant: QualityVariant =
    product.qualityVariants.find((v) => v._id === selectedVariantId) || product.qualityVariants[0];

  const isEggsWithTray =
    product.categorySlug === 'eggs' && product.unit === 'per egg' && Boolean(variant.trayPrice);

  const activePrice =
    isEggsWithTray && purchaseMode === 'tray'
      ? variant.trayPrice ?? variant.price * (product.trayQuantity || 30)
      : variant.price;
  const activeUnit = isEggsWithTray && purchaseMode === 'tray' ? 'per tray' : product.unit;
  const inStock = variant.isAvailable && variant.stock > 0;
  const maxOrderQty =
    isEggsWithTray && purchaseMode === 'tray'
      ? Math.floor(variant.stock / (product.trayQuantity || 30))
      : variant.stock;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <Link
        to={`/${product.categorySlug}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to {getCategoryLabel(product.categorySlug)}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Product Photo */}
        <div className="space-y-4">
          <div className="rounded-3xl overflow-hidden bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 aspect-[4/3]">
            <img
              src={resolveImageUrl(product.images?.[0]?.url)}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs text-stone-700 dark:text-stone-300 space-y-1">
              <p className="font-bold text-emerald-900 dark:text-emerald-300">
                Farm Quality & Health Verification
              </p>
              <p>
                Every batch is inspected before dispatch. {product.vaccinationInfo || 'Raised under strict farm hygiene standards.'}
              </p>
            </div>
          </div>
        </div>

        {/* Details & Purchase Panel */}
        <div className="space-y-6">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              {getCategoryLabel(product.categorySlug)}
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-stone-900 dark:text-white mt-3">
              {product.name}
            </h1>
            {product.breedOrType && (
              <p className="text-sm font-medium text-stone-500 dark:text-stone-400 mt-1">
                Breed / Type: {product.breedOrType}
              </p>
            )}
          </div>

          <p className="text-stone-600 dark:text-stone-300 leading-relaxed">{product.description}</p>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {product.age && (
              <div className="p-3 rounded-xl bg-stone-100 dark:bg-stone-800">
                <span className="text-stone-500 block">Age</span>
                <strong className="text-stone-900 dark:text-white">{product.age}</strong>
              </div>
            )}
            {product.brand && (
              <div className="p-3 rounded-xl bg-stone-100 dark:bg-stone-800">
                <span className="text-stone-500 block">Brand</span>
                <strong className="text-stone-900 dark:text-white">{product.brand}</strong>
              </div>
            )}
            {product.feedStage && (
              <div className="p-3 rounded-xl bg-stone-100 dark:bg-stone-800">
                <span className="text-stone-500 block">Feed Stage</span>
                <strong className="text-stone-900 dark:text-white">{product.feedStage}</strong>
              </div>
            )}
            {product.feedType && (
              <div className="p-3 rounded-xl bg-stone-100 dark:bg-stone-800">
                <span className="text-stone-500 block">Form</span>
                <strong className="text-stone-900 dark:text-white">{product.feedType}</strong>
              </div>
            )}
            {product.trayQuantity && (
              <div className="p-3 rounded-xl bg-stone-100 dark:bg-stone-800">
                <span className="text-stone-500 block">Tray Quantity</span>
                <strong className="text-stone-900 dark:text-white">{product.trayQuantity} Eggs / Tray</strong>
              </div>
            )}
            {variant.weight && (
              <div className="p-3 rounded-xl bg-stone-100 dark:bg-stone-800">
                <span className="text-stone-500 block">Weight / Size</span>
                <strong className="text-stone-900 dark:text-white">{variant.weight}</strong>
              </div>
            )}
          </div>

          {/* Quality Selection */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
              Select Quality Grade
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {product.qualityVariants.map((v) => {
                const selected = v._id === variant._id;
                return (
                  <button
                    key={v._id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(v._id);
                      setQuantity(1);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      selected
                        ? 'border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/50 ring-2 ring-emerald-600/20'
                        : 'border-stone-200 dark:border-stone-800 hover:border-emerald-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-stone-900 dark:text-white">
                        {v.qualityName}
                      </span>
                      {selected && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-display font-bold text-lg text-emerald-800 dark:text-emerald-400">
                        {formatCurrency(v.price)}
                      </span>
                      <span className="text-xs text-stone-500">{product.unit}</span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-1">
                      {v.stock > 0 ? `${v.stock} available now` : 'Out of stock — Pre-Book Open'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {isEggsWithTray && (
            <div className="inline-flex rounded-xl bg-stone-100 dark:bg-stone-800 p-1">
              <button
                type="button"
                onClick={() => {
                  setPurchaseMode('unit');
                  setQuantity(1);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                  purchaseMode === 'unit' ? 'bg-white dark:bg-stone-700 shadow-xs' : 'text-stone-500'
                }`}
              >
                Buy Per Egg ({formatCurrency(variant.price)})
              </button>
              <button
                type="button"
                onClick={() => {
                  setPurchaseMode('tray');
                  setQuantity(1);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                  purchaseMode === 'tray' ? 'bg-white dark:bg-stone-700 shadow-xs' : 'text-stone-500'
                }`}
              >
                Buy Per Tray ({product.trayQuantity || 30} Eggs • {formatCurrency(variant.trayPrice)})
              </button>
            </div>
          )}

          {/* Price & Actions */}
          <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs text-stone-500 block">Total Price ({quantity} × {activeUnit})</span>
                <span className="font-display font-extrabold text-3xl text-emerald-800 dark:text-emerald-400">
                  {formatCurrency(activePrice * quantity)}
                </span>
              </div>
              {inStock && maxOrderQty > 0 && (
                <QuantitySelector value={quantity} max={maxOrderQty} onChange={setQuantity} />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                disabled={!inStock || maxOrderQty < 1}
                onClick={() => {
                  addToCart(product, variant, quantity, isEggsWithTray ? purchaseMode : 'unit');
                  showToast('Added to cart!', 'success');
                }}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-200 disabled:text-stone-400 text-white font-semibold text-sm transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                disabled={!inStock || maxOrderQty < 1}
                onClick={() => {
                  addToCart(product, variant, quantity, isEggsWithTray ? purchaseMode : 'unit');
                  navigate('/checkout');
                }}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 disabled:bg-stone-200 disabled:text-stone-400 text-stone-950 font-bold text-sm transition-colors"
              >
                <Zap className="w-4 h-4" />
                Buy Now
              </button>

              <Link
                to={`/advance-booking?productId=${product._id}&variantId=${variant._id}`}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-emerald-700 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 font-semibold text-sm transition-colors"
              >
                <CalendarClock className="w-4 h-4" />
                Book in Advance
              </Link>
            </div>

            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hello ${settings.farmName}, I would like to enquire about ${product.name} (${variant.qualityName}).`
              )}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-100"
            >
              <MessageCircle className="w-4 h-4" />
              Enquire on WhatsApp about this Product
            </a>
          </div>
        </div>
      </div>

      {/* Quality Grades Comparison Table for this Product */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 sm:p-8">
        <h2 className="font-display font-bold text-xl text-stone-900 dark:text-white mb-4">
          Compare Available Quality Grades for {product.name}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-stone-200 dark:border-stone-800 text-stone-500">
              <tr>
                <th className="py-3 px-4">Quality Grade</th>
                <th className="py-3 px-4">Weight / Spec</th>
                <th className="py-3 px-4">Unit Price</th>
                {product.categorySlug === 'eggs' && <th className="py-3 px-4">Tray Price</th>}
                <th className="py-3 px-4">Immediate Stock</th>
                <th className="py-3 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {product.qualityVariants.map((v) => (
                <tr key={v._id}>
                  <td className="py-3 px-4 font-semibold">{v.qualityName}</td>
                  <td className="py-3 px-4">{v.weight || 'Standard'}</td>
                  <td className="py-3 px-4 font-bold text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(v.price)} {product.unit}
                  </td>
                  {product.categorySlug === 'eggs' && (
                    <td className="py-3 px-4">{v.trayPrice ? formatCurrency(v.trayPrice) : '—'}</td>
                  )}
                  <td className="py-3 px-4">
                    {v.stock > 0 ? `${v.stock} available` : 'Out of Stock (Advance Booking Open)'}
                  </td>
                  <td className="py-3 px-4 text-xs text-stone-500">{v.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

