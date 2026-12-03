import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RotateCcw, Package } from 'lucide-react';
import { orderApi } from '../api/orderApi';
import { productApi } from '../api/productApi';
import type { Order } from '../types';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { OrderStatusBadge } from '../components/common/StatusBadges';

export const MyOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    orderApi
      .getMyOrders()
      .then((res) => setOrders(res.orders))
      .catch((err: any) => showToast(err?.message || 'Could not load orders', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleReorder = async (order: Order) => {
    let addedCount = 0;
    for (const item of order.items) {
      try {
        const res = await productApi.getProduct(item.product);
        const variant = res.product.qualityVariants.find((v) => v._id === item.qualityVariantId);
        if (variant && variant.stock > 0) {
          addToCart(res.product, variant, item.quantity, item.purchaseMode);
          addedCount++;
        }
      } catch {
        // Ignore unavailable products
      }
    }
    if (addedCount > 0) {
      showToast(`Added ${addedCount} item(s) back to your cart`, 'success');
      navigate('/cart');
    } else {
      showToast('Items from this order are currently out of immediate stock. Try Advance Booking!', 'info');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-extrabold text-3xl text-stone-900 dark:text-white">
          My Orders
        </h1>
        <Link to="/shop" className="text-sm font-semibold text-emerald-700 hover:underline">
          Shop More
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-12 text-center space-y-3">
          <Package className="w-10 h-10 mx-auto text-stone-400" />
          <p className="font-bold">You haven’t placed any orders yet.</p>
          <Link to="/shop" className="inline-block px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 dark:border-stone-800 pb-4">
                <div>
                  <p className="font-display font-bold text-lg">{order.orderNumber}</p>
                  <p className="text-xs text-stone-500">
                    Placed on {formatDateTime(order.createdAt)} •{' '}
                    <span className="capitalize">{order.fulfillmentType}</span> •{' '}
                    <span className="uppercase">{order.paymentMethod.replace(/_/g, ' ')}</span> ({order.paymentStatus})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.orderStatus} />
                  <button
                    onClick={() => handleReorder(order)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-100"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reorder
                  </button>
                </div>
              </div>

              <div className="divide-y divide-stone-100 dark:divide-stone-800 text-sm">
                {order.items.map((item) => (
                  <div key={item._id} className="py-2 flex justify-between">
                    <span>
                      {item.productName} <span className="text-stone-500">({item.qualityName})</span> ×{' '}
                      <strong>{item.quantity}</strong>
                    </span>
                    <span className="font-semibold">{formatCurrency(item.lineTotal)}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 dark:border-stone-800 text-sm">
                <span className="text-xs text-stone-500">
                  Latest update: {order.statusHistory?.[order.statusHistory.length - 1]?.note || 'Order recorded'}
                </span>
                <span className="font-display font-extrabold text-lg text-emerald-800 dark:text-emerald-400">
                  Total: {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

