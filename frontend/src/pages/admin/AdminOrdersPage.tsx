import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import type { Order } from '../../types';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { OrderStatusBadge } from '../../components/common/StatusBadges';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { showToast } = useToast();

  const loadOrders = () => {
    setLoading(true);
    adminApi
      .getOrders({ status: statusFilter, search, dateFrom })
      .then((res) => setOrders(res.orders))
      .catch((err: any) => showToast(err?.message || 'Could not load orders', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, dateFrom]);

  const handleUpdateOrder = async (
    id: string,
    updates: { orderStatus?: string; paymentStatus?: string }
  ) => {
    try {
      const res = await adminApi.updateOrder(id, updates);
      showToast('Order updated', 'success');
      if (selectedOrder?._id === id) setSelectedOrder(res.order);
      loadOrders();
    } catch (err: any) {
      showToast(err.message || 'Failed to update order', 'error');
    }
  };

  return (
    <AdminLayout title="Order Management" subtitle="Search, track, and update customer orders & payments">
      <div className="space-y-6">
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              placeholder="Search order #, customer name, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadOrders()}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparing">Preparing</option>
            <option value="ready_for_pickup">Ready for Pickup</option>
            <option value="out_for_delivery">Out for Delivery</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
          />
          <button
            onClick={loadOrders}
            className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
          >
            Search
          </button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[820px]">
              <thead className="border-b border-stone-200 dark:border-stone-800 text-stone-500 text-xs uppercase">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Items / Total</th>
                  <th className="py-3 px-4">Order Status</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 px-4">
                      <p className="font-bold">{o.orderNumber}</p>
                      <p className="text-xs text-stone-500">{formatDateTime(o.createdAt)}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{o.customerSnapshot.name}</p>
                      <p className="text-xs text-stone-500">{o.customerSnapshot.phone}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-emerald-700 dark:text-emerald-400">
                        {formatCurrency(o.totalAmount)}
                      </p>
                      <p className="text-xs text-stone-500">{o.items.length} item(s) • {o.fulfillmentType}</p>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1.5">
                        <OrderStatusBadge status={o.orderStatus} />
                        <select
                          value={o.orderStatus}
                          onChange={(e) => handleUpdateOrder(o._id, { orderStatus: e.target.value })}
                          className="px-2 py-1 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="preparing">Preparing</option>
                          <option value="ready_for_pickup">Ready for Pickup</option>
                          <option value="out_for_delivery">Out for Delivery</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-xs uppercase font-semibold">{o.paymentMethod.replace(/_/g, ' ')}</p>
                      <select
                        value={o.paymentStatus}
                        onChange={(e) => handleUpdateOrder(o._id, { paymentStatus: e.target.value })}
                        className="mt-1 px-2 py-1 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                      >
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="failed">Failed</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(o)}
                        className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-xs font-semibold hover:bg-stone-100 dark:hover:bg-stone-800"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
              <p className="text-center py-10 text-sm text-stone-500">No matching orders found.</p>
            )}
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-xl w-full p-6 space-y-4 border border-stone-200 dark:border-stone-800">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-bold text-lg">{selectedOrder.orderNumber}</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-sm font-semibold">
                Close
              </button>
            </div>
            <div className="text-xs space-y-1 bg-stone-50 dark:bg-stone-800 p-3.5 rounded-2xl">
              <p><strong>Customer:</strong> {selectedOrder.customerSnapshot.name} ({selectedOrder.customerSnapshot.phone})</p>
              <p><strong>Email:</strong> {selectedOrder.customerSnapshot.email}</p>
              {selectedOrder.deliveryAddress?.line1 && (
                <p>
                  <strong>Address:</strong> {selectedOrder.deliveryAddress.line1},{' '}
                  {selectedOrder.deliveryAddress.city}, {selectedOrder.deliveryAddress.state} -{' '}
                  {selectedOrder.deliveryAddress.postalCode}
                </p>
              )}
              {selectedOrder.notes && <p><strong>Notes:</strong> {selectedOrder.notes}</p>}
            </div>
            <div className="divide-y divide-stone-100 dark:divide-stone-800 text-sm">
              {selectedOrder.items.map((item) => (
                <div key={item._id} className="py-2 flex justify-between">
                  <span>
                    {item.productName} ({item.qualityName}) × {item.quantity}
                  </span>
                  <span className="font-bold">{formatCurrency(item.lineTotal)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold border-t border-stone-200 dark:border-stone-800 pt-3">
              <span>Total</span>
              <span>{formatCurrency(selectedOrder.totalAmount)}</span>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

