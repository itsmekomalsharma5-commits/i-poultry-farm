import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, PackageCheck, ArrowRight } from 'lucide-react';
import { orderApi } from '../api/orderApi';
import type { Order } from '../types';
import { formatCurrency, formatDateTime, getOrderStatusLabel } from '../utils/formatters';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const OrderConfirmationPage: React.FC = () => {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    orderApi
      .getOrderById(id)
      .then((res) => setOrder(res.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!order) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center">
        <p className="font-bold">Order not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-8 shadow-sm space-y-6">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="font-display font-extrabold text-3xl text-stone-900 dark:text-white">
            Order Confirmed!
          </h1>
          <p className="text-sm text-stone-500">
            Order Number: <strong className="text-stone-900 dark:text-white">{order.orderNumber}</strong> •{' '}
            {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-stone-50 dark:bg-stone-800 p-4 rounded-2xl">
          <div>
            <span className="text-stone-500 block">Status</span>
            <strong className="text-emerald-700 dark:text-emerald-400">
              {getOrderStatusLabel(order.orderStatus)}
            </strong>
          </div>
          <div>
            <span className="text-stone-500 block">Fulfillment</span>
            <strong className="capitalize">{order.fulfillmentType}</strong>
          </div>
          <div>
            <span className="text-stone-500 block">Payment</span>
            <strong className="uppercase">{order.paymentMethod.replace(/_/g, ' ')} ({order.paymentStatus})</strong>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-bold text-sm text-stone-700 dark:text-stone-200">Ordered Items</h3>
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {order.items.map((item) => (
              <div key={item._id} className="py-2.5 flex justify-between text-sm">
                <span>
                  {item.productName} ({item.qualityName}) × {item.quantity}
                </span>
                <span className="font-semibold">{formatCurrency(item.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex justify-between font-display font-bold text-lg">
            <span>Total Amount</span>
            <span className="text-emerald-800 dark:text-emerald-400">{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/my-orders"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
          >
            <PackageCheck className="w-4 h-4" />
            Track My Order
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-sm font-semibold"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

