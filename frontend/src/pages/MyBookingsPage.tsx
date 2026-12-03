import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import { bookingApi } from '../api/bookingApi';
import type { AdvanceBooking } from '../types';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { BookingStatusBadge } from '../components/common/StatusBadges';

export const MyBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<AdvanceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const loadBookings = () => {
    setLoading(true);
    bookingApi
      .getMyBookings()
      .then((res) => setBookings(res.bookings))
      .catch((err: any) => showToast(err?.message || 'Could not load bookings', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id: string) => {
    try {
      await bookingApi.cancelMyBooking(id);
      showToast('Advance booking cancelled', 'info');
      loadBookings();
    } catch (err: any) {
      showToast(err.message || 'Could not cancel booking', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-extrabold text-3xl text-stone-900 dark:text-white">
          My Advance Bookings
        </h1>
        <Link
          to="/advance-booking"
          className="px-4 py-2 rounded-xl bg-amber-400 text-stone-950 text-sm font-bold"
        >
          + New Advance Booking
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-12 text-center space-y-3">
          <CalendarClock className="w-10 h-10 mx-auto text-stone-400" />
          <p className="font-bold">No advance bookings found.</p>
          <Link
            to="/advance-booking"
            className="inline-block px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
          >
            Schedule an Advance Booking
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-3 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-lg">{b.bookingNumber}</p>
                  <p className="text-xs text-stone-500">
                    {b.productName} ({b.qualityName}) × {b.quantity} {b.unit}
                  </p>
                </div>
                <BookingStatusBadge status={b.status} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-stone-50 dark:bg-stone-800 p-3.5 rounded-2xl">
                <div>
                  <span className="text-stone-500 block">Target Delivery / Pickup</span>
                  <strong>{formatDate(b.preferredDeliveryDate)}</strong>
                </div>
                <div>
                  <span className="text-stone-500 block">Time Slot & Mode</span>
                  <strong className="capitalize">{b.fulfillmentType} • {b.preferredTimeSlot}</strong>
                </div>
                <div>
                  <span className="text-stone-500 block">Estimated Total</span>
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(b.estimatedTotal)}
                  </strong>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-stone-500">
                  {b.isFutureStockBooking ? 'Future Hatch / Restock Allocation' : 'Standard Scheduled Booking'}
                </span>
                {!['Completed', 'Cancelled'].includes(b.status) && (
                  <button
                    onClick={() => handleCancel(b._id)}
                    className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 font-semibold hover:bg-red-50"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

