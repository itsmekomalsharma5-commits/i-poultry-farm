import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { OrderStatusBadge, BookingStatusBadge } from '../../components/common/StatusBadges';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const AdminCustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<any | null>(null);
  const { showToast } = useToast();

  const loadCustomers = () => {
    setLoading(true);
    adminApi
      .getCustomers(search)
      .then((res) => setCustomers(res.customers))
      .catch((err: any) => showToast(err?.message || 'Could not load customers', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const viewCustomer = async (id: string) => {
    try {
      const res = await adminApi.getCustomerDetails(id);
      setDetail(res);
    } catch (err: any) {
      showToast(err.message || 'Could not load customer details', 'error');
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await adminApi.updateCustomer(id, { isActive: !current });
      showToast(`Customer ${!current ? 'activated' : 'deactivated'}`, 'info');
      loadCustomers();
    } catch (err: any) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  return (
    <AdminLayout title="Customer Management" subtitle="Search customers, inspect order & booking history">
      <div className="space-y-6">
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-4 flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              placeholder="Search customer name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadCustomers()}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
          </div>
          <button
            onClick={loadCustomers}
            className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
          >
            Search
          </button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[740px]">
              <thead className="border-b border-stone-200 dark:border-stone-800 text-stone-500 text-xs uppercase">
                <tr>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Orders</th>
                  <th className="py-3 px-4">Bookings</th>
                  <th className="py-3 px-4">Total Spent</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {customers.map((c) => (
                  <tr key={c._id}>
                    <td className="py-3 px-4">
                      <p className="font-bold">{c.name}</p>
                      <p className="text-xs text-stone-500">Joined {formatDate(c.createdAt)}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <p>{c.email}</p>
                      <p className="text-stone-500">{c.phone}</p>
                    </td>
                    <td className="py-3 px-4 font-semibold">{c.ordersCount}</td>
                    <td className="py-3 px-4 font-semibold">{c.bookingsCount}</td>
                    <td className="py-3 px-4 font-bold text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(c.totalSpent)}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => viewCustomer(c._id)}
                        className="px-3 py-1 rounded-lg border border-stone-200 dark:border-stone-700 text-xs font-semibold"
                      >
                        History
                      </button>
                      <button
                        onClick={() => toggleActive(c._id, c.isActive)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                          c.isActive
                            ? 'bg-red-50 text-red-700 hover:bg-red-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {c.isActive ? 'Disable' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 border border-stone-200 dark:border-stone-800">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-display font-bold text-xl">{detail.customer.name}</h3>
                <p className="text-xs text-stone-500">
                  {detail.customer.email} • {detail.customer.phone}
                </p>
              </div>
              <button onClick={() => setDetail(null)} className="text-sm font-semibold">
                Close
              </button>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-sm">Order History ({detail.orders.length})</h4>
              {detail.orders.map((o: any) => (
                <div key={o._id} className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800 flex justify-between text-xs">
                  <span>{o.orderNumber} • {formatDate(o.createdAt)}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{formatCurrency(o.totalAmount)}</span>
                    <OrderStatusBadge status={o.orderStatus} />
                  </div>
                </div>
              ))}
              {detail.orders.length === 0 && <p className="text-xs text-stone-500">No orders.</p>}
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-sm">Booking History ({detail.bookings.length})</h4>
              {detail.bookings.map((b: any) => (
                <div key={b._id} className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800 flex justify-between text-xs">
                  <span>{b.bookingNumber} • {b.productName} × {b.quantity}</span>
                  <BookingStatusBadge status={b.status} />
                </div>
              ))}
              {detail.bookings.length === 0 && <p className="text-xs text-stone-500">No bookings.</p>}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

