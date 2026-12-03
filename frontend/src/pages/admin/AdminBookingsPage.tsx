import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import type { AdvanceBooking, BookingStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { BookingStatusBadge } from '../../components/common/StatusBadges';
import { formatCurrency, formatDate } from '../../utils/formatters';

const STATUSES: BookingStatus[] = [
  'Booking Requested',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Completed',
  'Cancelled',
];

export const AdminBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<AdvanceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<AdvanceBooking | null>(null);
  const [notesInput, setNotesInput] = useState('');

  const { showToast } = useToast();

  const loadBookings = () => {
    setLoading(true);
    adminApi
      .getBookings({ status: statusFilter, search })
      .then((res) => setBookings(res.bookings))
      .catch((err: any) => showToast(err?.message || 'Could not load bookings', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, [statusFilter]);

  const handleStatusChange = async (id: string, status: BookingStatus, internalAdminNotes?: string) => {
    try {
      await adminApi.updateBooking(id, {
        status,
        internalAdminNotes,
        allocateFutureStock: status === 'Confirmed',
      });
      showToast(`Booking updated to ${status}`, 'success');
      setEditing(null);
      loadBookings();
    } catch (err: any) {
      showToast(err.message || 'Could not update booking', 'error');
    }
  };

  return (
    <AdminLayout
      title="Advance Booking Management"
      subtitle="Confirm, schedule, allocate future stock, or update booking statuses"
    >
      <div className="space-y-6">
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              placeholder="Search booking #, customer, phone, product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadBookings()}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
          >
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button
            onClick={loadBookings}
            className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
          >
            Search
          </button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[860px]">
              <thead className="border-b border-stone-200 dark:border-stone-800 text-stone-500 text-xs uppercase">
                <tr>
                  <th className="py-3 px-4">Booking #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Product & Qty</th>
                  <th className="py-3 px-4">Target Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 px-4">
                      <p className="font-bold">{b.bookingNumber}</p>
                      {b.isFutureStockBooking && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                          Future Stock {b.futureStockAllocated ? '(Allocated)' : ''}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{b.customerName}</p>
                      <p className="text-xs text-stone-500">{b.phone}</p>
                      <p className="text-[11px] text-stone-400 truncate max-w-[180px]">{b.address}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{b.productName}</p>
                      <p className="text-xs text-stone-500">
                        {b.qualityName} × {b.quantity} ({formatCurrency(b.estimatedTotal)})
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <p className="font-semibold">{formatDate(b.preferredDeliveryDate)}</p>
                      <p className="text-stone-500 capitalize">{b.fulfillmentType} • {b.preferredTimeSlot}</p>
                    </td>
                    <td className="py-3 px-4 space-y-1.5">
                      <BookingStatusBadge status={b.status} />
                      <select
                        value={b.status}
                        onChange={(e) => handleStatusChange(b._id, e.target.value as BookingStatus)}
                        className="block w-full px-2 py-1 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      {b.status === 'Booking Requested' && (
                        <button
                          onClick={() => handleStatusChange(b._id, 'Confirmed', 'Confirmed by farm admin')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Confirm
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setEditing(b);
                          setNotesInput(b.internalAdminNotes || '');
                        }}
                        className="px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 text-xs font-semibold"
                      >
                        Notes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {bookings.length === 0 && (
              <p className="text-center py-10 text-sm text-stone-500">No advance bookings found.</p>
            )}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-md w-full p-6 space-y-4 border border-stone-200 dark:border-stone-800">
            <h3 className="font-display font-bold text-lg">
              Internal Admin Notes — {editing.bookingNumber}
            </h3>
            {editing.notes && (
              <p className="text-xs bg-stone-50 dark:bg-stone-800 p-3 rounded-xl">
                <strong>Customer Note:</strong> {editing.notes}
              </p>
            )}
            <textarea
              rows={4}
              placeholder="Internal notes (hatch batch #, driver, expected readiness)..."
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => handleStatusChange(editing._id, editing.status, notesInput)}
                className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

