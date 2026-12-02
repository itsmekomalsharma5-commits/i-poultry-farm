import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarCheck2, ArrowRight } from 'lucide-react';
import { bookingApi } from '../api/bookingApi';
import type { AdvanceBooking } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { BookingStatusBadge } from '../components/common/StatusBadges';

export const BookingConfirmationPage: React.FC = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState<AdvanceBooking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    bookingApi
      .getBookingById(id)
      .then((res) => setBooking(res.booking))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!booking) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center">
        <p className="font-bold">Booking not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-8 shadow-sm space-y-6">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center justify-center">
            <CalendarCheck2 className="w-8 h-8" />
          </div>
          <h1 className="font-display font-extrabold text-3xl text-stone-900 dark:text-white">
            Advance Booking Requested!
          </h1>
          <p className="text-sm text-stone-500">
            Booking Reference: <strong className="text-stone-900 dark:text-white">{booking.bookingNumber}</strong>
          </p>
          <BookingStatusBadge status={booking.status} />
        </div>

        <div className="bg-stone-50 dark:bg-stone-800 rounded-2xl p-5 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-500">Product</span>
            <span className="font-semibold">{booking.productName} ({booking.qualityName})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Quantity</span>
            <span className="font-semibold">{booking.quantity} ({booking.unit})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Delivery / Pickup Date</span>
            <span className="font-semibold">{formatDate(booking.preferredDeliveryDate)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Time Slot</span>
            <span>{booking.preferredTimeSlot}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-stone-200 dark:border-stone-700 font-bold">
            <span>Estimated Total</span>
            <span className="text-emerald-700 dark:text-emerald-400">
              {formatCurrency(booking.estimatedTotal)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/my-bookings"
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
          >
            View My Bookings
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-sm font-semibold"
          >
            Browse Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

