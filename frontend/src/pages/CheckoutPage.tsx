import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Truck, Store, CreditCard, Banknote, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { orderApi } from '../api/orderApi';
import { formatCurrency } from '../utils/formatters';

export const CheckoutPage: React.FC = () => {
  const { items, subtotal, clearCart } = useCart();
  const { user, addresses } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'cash_at_farm' | 'razorpay'>('cod');
  const [paymentConfig, setPaymentConfig] = useState<{
    razorpayEnabled: boolean;
    mode: string;
    message: string;
  }>({ razorpayEnabled: false, mode: 'unavailable', message: '' });

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    landmark: '',
  });
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState('Morning (7:00 AM - 11:00 AM)');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState(() => `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  useEffect(() => {
    orderApi
      .getPaymentConfig()
      .then((res) => setPaymentConfig(res.config))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      if (def) {
        setAddress({
          fullName: def.fullName,
          phone: def.phone,
          line1: def.line1,
          line2: def.line2 || '',
          city: def.city,
          state: def.state,
          postalCode: def.postalCode,
          landmark: def.landmark || '',
        });
      } else {
        setAddress((prev) => ({
          ...prev,
          fullName: prev.fullName || user.name,
          phone: prev.phone || user.phone,
        }));
      }
    }
  }, [user, addresses]);

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl">Your cart is empty</h1>
        <Link to="/shop" className="inline-block px-5 py-2.5 rounded-xl bg-emerald-700 text-white font-semibold">
          Go to Shop
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5 bg-white dark:bg-stone-900 my-10 rounded-3xl border border-stone-200 dark:border-stone-800 p-8">
        <h1 className="font-display font-bold text-2xl text-stone-900 dark:text-white">
          Sign In to Place Your Order
        </h1>
        <p className="text-sm text-stone-500">
          Please log in or create a free customer account so you can track your order and delivery status.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            state={{ from: '/checkout' }}
            className="px-6 py-2.5 rounded-xl bg-emerald-700 text-white font-semibold text-sm"
          >
            Login
          </Link>
          <Link
            to="/register"
            state={{ from: '/checkout' }}
            className="px-6 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 font-semibold text-sm"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  const deliveryFee =
    fulfillmentType === 'pickup' || subtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.deliveryFee;
  const totalAmount = subtotal + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'razorpay' && !paymentConfig.razorpayEnabled) {
      showToast('Online payment is not configured yet. Please pick Cash on Delivery or Cash at Farm.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await orderApi.createOrder({
        items: items.map((i) => ({
          productId: i.productId,
          qualityVariantId: i.qualityVariantId,
          quantity: i.quantity,
          purchaseMode: i.purchaseMode,
        })),
        fulfillmentType,
        deliveryAddress: fulfillmentType === 'delivery' ? address : undefined,
        preferredDate: preferredDate || undefined,
        preferredTimeSlot,
        paymentMethod,
        idempotencyKey,
        notes,
      });

      if (paymentMethod === 'razorpay' && paymentConfig.razorpayEnabled) {
        if (!(window as any).Razorpay) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load Razorpay Checkout SDK'));
            document.body.appendChild(script);
          }).catch(() => {});
        }
        const rz = await orderApi.createRazorpayOrder(res.order._id);
        const options = {
          key: rz.keyId,
          amount: rz.amount,
          currency: rz.currency,
          name: settings.farmName,
          description: `Order ${res.order.orderNumber}`,
          order_id: rz.razorpayOrderId,
          handler: async (response: any) => {
            await orderApi.verifyRazorpayPayment({
              orderId: res.order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            clearCart();
            showToast('Payment verified & order confirmed!', 'success');
            navigate(`/order-confirmation/${res.order._id}`);
          },
          prefill: {
            name: user.name,
            email: user.email,
            contact: user.phone,
          },
        };
        const RazorpayCtor = (window as any).Razorpay;
        if (!RazorpayCtor) {
          showToast('Razorpay SDK failed to load. Order saved as pending payment.', 'error');
          navigate(`/order-confirmation/${res.order._id}`);
          return;
        }
        const rzp = new RazorpayCtor(options);
        rzp.open();
        return;
      }

      clearCart();
      showToast('Order placed successfully!', 'success');
      navigate(`/order-confirmation/${res.order._id}`);
    } catch (err: any) {
      showToast(err.message || 'Could not place order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display font-extrabold text-3xl text-stone-900 dark:text-white mb-8">
        Checkout
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Fulfillment Method */}
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg">1. Delivery or Farm Pickup</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFulfillmentType('delivery')}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  fulfillmentType === 'delivery'
                    ? 'border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/50'
                    : 'border-stone-200 dark:border-stone-800'
                }`}
              >
                <Truck className="w-5 h-5 text-emerald-700 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">Home / Farm Delivery</p>
                  <p className="text-xs text-stone-500">
                    {subtotal >= settings.freeDeliveryThreshold
                      ? 'Free delivery unlocked!'
                      : `Flat fee ${formatCurrency(settings.deliveryFee)}`}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFulfillmentType('pickup');
                  if (paymentMethod === 'cod') setPaymentMethod('cash_at_farm');
                }}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  fulfillmentType === 'pickup'
                    ? 'border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/50'
                    : 'border-stone-200 dark:border-stone-800'
                }`}
              >
                <Store className="w-5 h-5 text-emerald-700 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">Self Pickup at Farm</p>
                  <p className="text-xs text-stone-500">Zero delivery fee • {settings.businessHours}</p>
                </div>
              </button>
            </div>

            {fulfillmentType === 'delivery' ? (
              <div className="space-y-4 pt-2">
                {addresses.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-stone-500 mb-1.5">
                      Use Saved Address
                    </label>
                    <select
                      onChange={(e) => {
                        const found = addresses.find((a) => a._id === e.target.value);
                        if (found) {
                          setAddress({
                            fullName: found.fullName,
                            phone: found.phone,
                            line1: found.line1,
                            line2: found.line2 || '',
                            city: found.city,
                            state: found.state,
                            postalCode: found.postalCode,
                            landmark: found.landmark || '',
                          });
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl text-sm border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800"
                    >
                      {addresses.map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.label} — {a.line1}, {a.city}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Recipient Full Name"
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <input
                    required
                    placeholder="Phone Number"
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <input
                    required
                    placeholder="Street / Farm / House Address"
                    value={address.line1}
                    onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <input
                    required
                    placeholder="City / Village"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <input
                    required
                    placeholder="State"
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <input
                    required
                    placeholder="Postal / PIN Code"
                    value={address.postalCode}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <input
                    placeholder="Landmark (Optional)"
                    value={address.landmark}
                    onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800 text-sm text-stone-600 dark:text-stone-300">
                <p className="font-bold text-stone-900 dark:text-white">Pickup Location:</p>
                <p className="mt-1">{settings.address}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1">
                  Preferred Date (Optional)
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1">
                  Preferred Time Slot
                </label>
                <select
                  value={preferredTimeSlot}
                  onChange={(e) => setPreferredTimeSlot(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                >
                  <option>Morning (7:00 AM - 11:00 AM)</option>
                  <option>Midday (11:00 AM - 3:00 PM)</option>
                  <option>Evening (3:00 PM - 7:00 PM)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Payment Options */}
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg">2. Payment Method</h2>
            <div className="space-y-3">
              <label className="flex items-start gap-3 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 cursor-pointer hover:border-emerald-600">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1"
                />
                <Banknote className="w-5 h-5 text-emerald-700 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">Cash on Delivery</p>
                  <p className="text-xs text-stone-500">Pay via cash or UPI on delivery arrival.</p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 cursor-pointer hover:border-emerald-600">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cash_at_farm'}
                  onChange={() => setPaymentMethod('cash_at_farm')}
                  className="mt-1"
                />
                <Store className="w-5 h-5 text-emerald-700 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">Cash at Farm / Pickup</p>
                  <p className="text-xs text-stone-500">Inspect your birds or trays and pay at the farm counter.</p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-2xl border ${
                  paymentConfig.razorpayEnabled
                    ? 'border-stone-200 dark:border-stone-800 cursor-pointer hover:border-emerald-600'
                    : 'border-stone-200 dark:border-stone-800 opacity-70 cursor-not-allowed bg-stone-50 dark:bg-stone-800/40'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  disabled={!paymentConfig.razorpayEnabled}
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="mt-1"
                />
                <CreditCard className="w-5 h-5 text-emerald-700 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm">Online Payment (Razorpay)</p>
                    {!paymentConfig.razorpayEnabled ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        Unavailable (Not Configured)
                      </span>
                    ) : paymentConfig.mode === 'test' ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800">
                        Test Mode
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {paymentConfig.razorpayEnabled
                      ? 'Secure UPI, Card & NetBanking verified server-side.'
                      : paymentConfig.message || 'Online gateway keys are not configured yet.'}
                  </p>
                </div>
              </label>
            </div>

            {!paymentConfig.razorpayEnabled && (
              <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Razorpay online payment is disabled until API keys are added in backend `.env`. Cash on
                Delivery and Cash at Farm are active.
              </div>
            )}

            <textarea
              rows={2}
              placeholder="Order instructions / delivery notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 h-fit space-y-4">
          <h2 className="font-display font-bold text-xl">Order Review</h2>
          <div className="divide-y divide-stone-100 dark:divide-stone-800 max-h-64 overflow-y-auto">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.qualityVariantId}-${item.purchaseMode}`}
                className="py-2.5 flex justify-between text-xs gap-2"
              >
                <div>
                  <p className="font-semibold text-stone-800 dark:text-stone-100">
                    {item.productName} × {item.quantity}
                  </p>
                  <p className="text-stone-500">{item.qualityName} ({item.unit})</p>
                </div>
                <span className="font-bold">{formatCurrency(item.unitPrice * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-stone-200 dark:border-stone-800 pt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-stone-500">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Delivery Fee</span>
              <span>{deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-display font-extrabold text-lg pt-1">
              <span>Total Payable</span>
              <span className="text-emerald-800 dark:text-emerald-400">{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm transition-colors disabled:opacity-50"
          >
            {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
          </button>

          <p className="text-[11px] text-stone-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Server-verified pricing & real-time stock lock
          </p>
        </div>
      </form>
    </div>
  );
};

