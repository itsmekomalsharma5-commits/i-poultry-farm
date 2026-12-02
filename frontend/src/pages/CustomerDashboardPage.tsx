import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, MapPin, ShoppingBag, CalendarClock, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../api/authApi';
import { customerApi } from '../api/customerApi';
import { orderApi } from '../api/orderApi';
import { bookingApi } from '../api/bookingApi';
import type { AdvanceBooking, Order } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { OrderStatusBadge, BookingStatusBadge } from '../components/common/StatusBadges';

export const CustomerDashboardPage: React.FC = () => {
  const { user, addresses, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<AdvanceBooking[]>([]);

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    landmark: '',
    isDefault: true,
  });

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name, phone: user.phone });
    }
    orderApi.getMyOrders().then((res) => setOrders(res.orders)).catch(() => {});
    bookingApi.getMyBookings().then((res) => setBookings(res.bookings)).catch(() => {});
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authApi.updateProfile(profile);
      await refreshUser();
      showToast('Profile updated!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await customerApi.addAddress(addrForm);
      await refreshUser();
      setShowAddrForm(false);
      setAddrForm({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        line1: '',
        line2: '',
        city: '',
        state: '',
        postalCode: '',
        landmark: '',
        isDefault: false,
      });
      showToast('Delivery address saved!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to save address', 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await customerApi.deleteAddress(id);
      await refreshUser();
      showToast('Address removed', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not delete address', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-stone-900 dark:text-white">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-stone-500">Manage your farm orders, advance bookings, and delivery addresses</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/my-orders"
            className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
          >
            My Orders ({orders.length})
          </Link>
          <Link
            to="/my-bookings"
            className="px-4 py-2 rounded-xl bg-amber-400 text-stone-950 text-sm font-bold"
          >
            My Bookings ({bookings.length})
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-stone-500">Total Orders</p>
            <p className="font-display font-bold text-2xl">{orders.length}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <CalendarClock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-stone-500">Advance Bookings</p>
            <p className="font-display font-bold text-2xl">{bookings.length}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-stone-500">Saved Addresses</p>
            <p className="font-display font-bold text-2xl">{addresses.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Edit */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-700" />
            <h2 className="font-display font-bold text-lg">Profile Information</h2>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1">Full Name</label>
            <input
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1">Email</label>
            <input
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800/50 text-sm text-stone-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1">Phone</label>
            <input
              required
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Saved Addresses */}
        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-700" />
              <h2 className="font-display font-bold text-lg">Saved Delivery Addresses</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddrForm(!showAddrForm)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Add Address
            </button>
          </div>

          {showAddrForm && (
            <form onSubmit={handleAddAddress} className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Label (Home / Farm)"
                  value={addrForm.label}
                  onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                />
                <input
                  required
                  placeholder="Phone"
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                />
                <input
                  required
                  placeholder="Street / House / Farm Plot"
                  value={addrForm.line1}
                  onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                  className="col-span-2 px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                />
                <input
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                />
                <input
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                />
                <input
                  required
                  placeholder="PIN / Postal Code"
                  value={addrForm.postalCode}
                  onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
              >
                Save Address
              </button>
            </form>
          )}

          <div className="space-y-3">
            {addresses.length === 0 ? (
              <p className="text-xs text-stone-500">No saved delivery addresses yet.</p>
            ) : (
              addresses.map((addr) => (
                <div
                  key={addr._id}
                  className="p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {addr.label} {addr.isDefault ? '(Default)' : ''}
                    </span>
                    <p className="font-semibold text-stone-800 dark:text-stone-100 mt-0.5">
                      {addr.fullName} • {addr.phone}
                    </p>
                    <p className="text-stone-500">
                      {addr.line1}, {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteAddress(addr._id)}
                    className="text-stone-400 hover:text-red-500"
                    title="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders & Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Recent Orders</h2>
            <Link to="/my-orders" className="text-xs font-semibold text-emerald-700 hover:underline">
              View All
            </Link>
          </div>
          {orders.slice(0, 3).map((ord) => (
            <div
              key={ord._id}
              className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800 flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-bold">{ord.orderNumber}</p>
                <p className="text-stone-500">{formatDate(ord.createdAt)} • {ord.items.length} item(s)</p>
              </div>
              <div className="text-right space-y-1">
                <p className="font-bold">{formatCurrency(ord.totalAmount)}</p>
                <OrderStatusBadge status={ord.orderStatus} />
              </div>
            </div>
          ))}
          {orders.length === 0 && <p className="text-xs text-stone-500">No orders placed yet.</p>}
        </div>

        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Recent Advance Bookings</h2>
            <Link to="/my-bookings" className="text-xs font-semibold text-emerald-700 hover:underline">
              View All
            </Link>
          </div>
          {bookings.slice(0, 3).map((bkg) => (
            <div
              key={bkg._id}
              className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800 flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-bold">{bkg.bookingNumber}</p>
                <p className="text-stone-500">
                  {bkg.productName} × {bkg.quantity} • For {formatDate(bkg.preferredDeliveryDate)}
                </p>
              </div>
              <BookingStatusBadge status={bkg.status} />
            </div>
          ))}
          {bookings.length === 0 && <p className="text-xs text-stone-500">No advance bookings yet.</p>}
        </div>
      </div>
    </div>
  );
};

