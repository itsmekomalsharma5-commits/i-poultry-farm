import React from 'react';
import { getOrderStatusLabel } from '../../utils/formatters';

export const OrderStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    confirmed: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
    preparing: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
    ready_for_pickup: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300',
    out_for_delivery: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
    completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
        colors[status] || 'bg-stone-100 text-stone-700'
      }`}
    >
      {getOrderStatusLabel(status)}
    </span>
  );
};

export const BookingStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, string> = {
    'Booking Requested': 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    Confirmed: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
    Preparing: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
    'Ready for Pickup': 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300',
    'Out for Delivery': 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
    Completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    Cancelled: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
        colors[status] || 'bg-stone-100 text-stone-700'
      }`}
    >
      {status}
    </span>
  );
};

