import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarClock, CheckCircle2, Info, MessageCircle } from 'lucide-react';
import { productApi } from '../api/productApi';
import { bookingApi } from '../api/bookingApi';
import type { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatters';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const AdvanceBookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const [nextWeek] = useState(() =>
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );

  const [productId, setProductId] = useState(searchParams.get('productId') || '');
  const [variantId, setVariantId] = useState(searchParams.get('variantId') || '');
  const [quantity, setQuantity] = useState(20);
  const [preferredBookingDate, setPreferredBookingDate] = useState(today);
  const [preferredDeliveryDate, setPreferredDeliveryDate] = useState(nextWeek);
  const [preferredTimeSlot, setPreferredTimeSlot] = useState('Morning (7:00 AM - 11:00 AM)');
  const [fulfillmentType, setFulfillmentType] = useState<'pickup' | 'delivery'>('pickup');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    productApi
      .getProducts()
      .then((res) => {
        setProducts(res.products);
        const paramProd = searchParams.get('productId');
        const initialProd =
          res.products.find((p) => p._id === paramProd) || res.products[0];
        if (initialProd) {
          setProductId(initialProd._id);
          const paramVar = searchParams.get('variantId');
          const initialVar =
            initialProd.qualityVariants.find((v) => v._id === paramVar) ||
            initialProd.qualityVariants[0];
          if (initialVar) setVariantId(initialVar._id);
        }
      })
      .catch((err: any) => {
        showToast(err?.message || 'Could not load products for booking', 'error');
      })
      .finally(() => setLoading(false));
  }, [searchParams, showToast]);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setPhone((prev) => prev || user.phone);
    }
  }, [user]);

  const selectedProduct = products.find((p) => p._id === productId);
  const selectedVariant =
    selectedProduct?.qualityVariants.find((v) => v._id === variantId) ||
    selectedProduct?.qualityVariants[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !selectedVariant) return;

    setSubmitting(true);
    try {
      const res = await bookingApi.createBooking({
        productId: selectedProduct._id,
        qualityVariantId: selectedVariant._id,
        quantity,
        preferredBookingDate,
        preferredDeliveryDate,
        preferredTimeSlot,
        fulfillmentType,
        customerName,
        phone,
        address,
        notes,
      });
      showToast('Advance booking submitted!', 'success');
      navigate(`/booking-confirmation/${res.booking._id}`);
    } catch (err: any) {
      showToast(err.message || 'Could not submit advance booking', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-emerald-900 to-emerald-950 text-white p-8 sm:p-10">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-stone-950 text-xs font-bold">
            <CalendarClock className="w-3.5 h-3.5" />
            Advance Farm Reservation
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
            Book Poultry Products in Advance
          </h1>
          <p className="text-sm text-emerald-100/90">
            Reserve chicks, live chickens, daily egg trays, or feed bags for an upcoming date —
            including upcoming hatchery batches currently marked out of immediate stock.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <h2 className="font-display font-bold text-xl">Booking Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                Select Product
              </label>
              <select
                value={productId}
                onChange={(e) => {
                  const nextProd = products.find((p) => p._id === e.target.value);
                  setProductId(e.target.value);
                  if (nextProd?.qualityVariants[0]) {
                    setVariantId(nextProd.qualityVariants[0]._id);
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              >
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.categorySlug})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                Product Quality Grade
              </label>
              <select
                value={selectedVariant?._id || ''}
                onChange={(e) => setVariantId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              >
                {selectedProduct?.qualityVariants.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.qualityName} — {formatCurrency(v.price)} {selectedProduct.unit}{' '}
                    {v.stock === 0 ? '(Future Hatch / Pre-Book)' : `(${v.stock} in stock)`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedVariant && selectedVariant.stock === 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>Future Batch Pre-Booking:</strong> This item is currently out of immediate
                stock, and advance booking is open! Our farm team will confirm batch readiness for your
                chosen date.
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                Quantity ({selectedProduct?.unit})
              </label>
              <input
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                Preferred Booking Date
              </label>
              <input
                type="date"
                required
                min={today}
                value={preferredBookingDate}
                onChange={(e) => setPreferredBookingDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                Preferred Delivery / Pickup Date
              </label>
              <input
                type="date"
                required
                min={today}
                value={preferredDeliveryDate}
                onChange={(e) => setPreferredDeliveryDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                Fulfillment Type
              </label>
              <select
                value={fulfillmentType}
                onChange={(e) => setFulfillmentType(e.target.value as 'pickup' | 'delivery')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              >
                <option value="pickup">Self Pickup at Farm</option>
                <option value="delivery">Farm Delivery</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                Preferred Time Slot
              </label>
              <select
                value={preferredTimeSlot}
                onChange={(e) => setPreferredTimeSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              >
                <option>Morning (7:00 AM - 11:00 AM)</option>
                <option>Midday (11:00 AM - 3:00 PM)</option>
                <option>Evening (3:00 PM - 7:00 PM)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Your Name</label>
              <input
                required
                placeholder="Full Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Phone Number</label>
              <input
                required
                placeholder="Mobile / WhatsApp Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1">
              Address (Delivery Location or Your Village/City)
            </label>
            <input
              required
              placeholder="Complete address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1">
              Booking Notes (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="e.g., Vaccination certificate required, transport boxes, specific weight range..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm transition-colors disabled:opacity-50"
          >
            {submitting ? 'Submitting Booking...' : 'Submit Advance Booking Request'}
          </button>
        </form>

        {/* Booking Estimate & WhatsApp Help */}
        <div className="space-y-5">
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <h3 className="font-display font-bold text-lg">Booking Summary</h3>
            {selectedProduct && selectedVariant && (
              <div className="space-y-2 text-sm">
                <p className="font-bold text-stone-900 dark:text-white">{selectedProduct.name}</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                  {selectedVariant.qualityName}
                </p>
                <div className="flex justify-between pt-2 border-t border-stone-100 dark:border-stone-800">
                  <span className="text-stone-500">Rate</span>
                  <span>{formatCurrency(selectedVariant.price)} {selectedProduct.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Quantity</span>
                  <span>{quantity}</span>
                </div>
                <div className="flex justify-between font-display font-extrabold text-lg pt-2 border-t border-stone-100 dark:border-stone-800">
                  <span>Estimated Total</span>
                  <span className="text-emerald-800 dark:text-emerald-400">
                    {formatCurrency(selectedVariant.price * quantity)}
                  </span>
                </div>
              </div>
            )}

            <div className="pt-2 space-y-2 text-xs text-stone-500">
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Admin confirms batch availability & locks stock
              </p>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Track status anytime from My Bookings
              </p>
            </div>
          </div>

          <a
            href={buildWhatsAppUrl(
              settings.whatsappNumber,
              `Hello ${settings.farmName}, I want to enquire about advance booking ${quantity} of ${
                selectedProduct?.name || 'poultry products'
              } for ${preferredDeliveryDate}.`
            )}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            Ask on WhatsApp About This Batch
          </a>
        </div>
      </div>
    </div>
  );
};

