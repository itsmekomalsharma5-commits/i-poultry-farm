import React, { useEffect, useState } from 'react';
import { adminApi } from '../../api/adminApi';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminSettingsPage: React.FC = () => {
  const [form, setForm] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { refreshSettings } = useSettings();
  const { showToast } = useToast();

  useEffect(() => {
    adminApi
      .getSettings()
      .then((res) => setForm(res.settings))
      .catch((err: any) => showToast(err?.message || 'Could not load settings', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings(form);
      await refreshSettings();
      showToast('Farm settings saved!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Farm & Store Settings"
      subtitle="Configure WhatsApp number, contact details, delivery pricing, and inventory policy"
    >
      {loading || !form ? (
        <LoadingSpinner />
      ) : (
        <form
          onSubmit={handleSave}
          className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 sm:p-8 max-w-3xl space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Farm Name</label>
              <input
                value={form.farmName || ''}
                onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Tagline</label>
              <input
                value={form.tagline || ''}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Phone Display</label>
              <input
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                WhatsApp Number (Country code + digits, e.g. 919876543210)
              </label>
              <input
                value={form.whatsappNumber || ''}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Email</label>
              <input
                value={form.email || ''}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Business Hours</label>
              <input
                value={form.businessHours || ''}
                onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1">Farm Address</label>
            <input
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                Google Maps Link
              </label>
              <input
                value={form.googleMapsLink || ''}
                onChange={(e) => setForm({ ...form, googleMapsLink: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                Inventory Deduction Policy
              </label>
              <select
                value={form.inventoryDeductionPolicy || 'on_order_placed'}
                onChange={(e) => setForm({ ...form, inventoryDeductionPolicy: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              >
                <option value="on_order_placed">Deduct Immediately on Order Placed</option>
                <option value="on_order_confirmed">Deduct When Admin Confirms Order</option>
                <option value="on_order_completed">Deduct When Order is Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Delivery Fee (₹)</label>
              <input
                type="number"
                min={0}
                value={form.deliveryFee ?? 60}
                onChange={(e) => setForm({ ...form, deliveryFee: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">
                Free Delivery Threshold (₹)
              </label>
              <input
                type="number"
                min={0}
                value={form.freeDeliveryThreshold ?? 1500}
                onChange={(e) =>
                  setForm({ ...form, freeDeliveryThreshold: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(form.allowAdvanceBookingForOutOfStock)}
              onChange={(e) =>
                setForm({ ...form, allowAdvanceBookingForOutOfStock: e.target.checked })
              }
            />
            Allow customers to submit advance bookings for currently out-of-stock products
          </label>

          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800 text-xs">
            <strong>Razorpay Online Gateway Status:</strong>{' '}
            {form.razorpayEnabled ? (
              <span className="text-emerald-600 font-bold">Configured & Enabled</span>
            ) : (
              <span className="text-amber-700 dark:text-amber-300 font-semibold">
                Not Configured (Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend .env)
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm disabled:opacity-50"
          >
            {saving ? 'Saving Settings...' : 'Save Settings'}
          </button>
        </form>
      )}
    </AdminLayout>
  );
};

