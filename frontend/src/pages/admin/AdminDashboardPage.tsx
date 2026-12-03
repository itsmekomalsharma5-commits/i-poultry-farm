import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  CalendarClock,
  Users,
  Package,
  AlertTriangle,
  IndianRupee,
  Clock,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { OrderStatusBadge, BookingStatusBadge } from '../../components/common/StatusBadges';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const AdminDashboardPage: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setSummary(res.summary))
      .catch(() => setSummary(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout title="Dashboard Overview" subtitle="Real-time farm sales, inventory, and bookings">
      {loading || !summary ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-8">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Total Revenue',
                value: formatCurrency(summary.totalRevenue),
                sub: `Paid: ${formatCurrency(summary.paidRevenue)}`,
                icon: IndianRupee,
                tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
              },
              {
                label: 'Total Orders',
                value: summary.totalOrders,
                sub: `Today's Orders: ${summary.todaysOrders}`,
                icon: ShoppingBag,
                tone: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
              },
              {
                label: 'Advance Bookings',
                value: summary.totalBookings,
                sub: `Pending Approval: ${summary.pendingBookings}`,
                icon: CalendarClock,
                tone: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
              },
              {
                label: 'Total Customers',
                value: summary.totalCustomers,
                sub: `${summary.totalProducts} Active Products`,
                icon: Users,
                tone: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 flex items-start justify-between shadow-xs"
                >
                  <div>
                    <p className="text-xs font-semibold text-stone-500">{kpi.label}</p>
                    <p className="font-display font-extrabold text-2xl text-stone-900 dark:text-white mt-1">
                      {kpi.value}
                    </p>
                    <p className="text-xs text-stone-500 mt-1">{kpi.sub}</p>
                  </div>
                  <div className={`p-3 rounded-xl ${kpi.tone}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Alerts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-2xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
                <div>
                  <p className="font-bold text-sm text-amber-950 dark:text-amber-200">
                    {summary.lowStockCount} Low-Stock & {summary.outOfStockCount} Out-of-Stock Variants
                  </p>
                  <p className="text-xs text-amber-800/80 dark:text-amber-300/80">
                    Review immediate stock and future booking allocations
                  </p>
                </div>
              </div>
              <Link
                to="/admin/inventory"
                className="px-3.5 py-2 rounded-xl bg-amber-400 text-stone-950 text-xs font-bold shrink-0"
              >
                Manage Stock
              </Link>
            </div>

            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6 text-emerald-700" />
                <div>
                  <p className="font-bold text-sm">
                    {summary.pendingBookings} Pending Advance Booking Requests
                  </p>
                  <p className="text-xs text-stone-500">Confirm or schedule upcoming customer batches</p>
                </div>
              </div>
              <Link
                to="/admin/bookings"
                className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold shrink-0"
              >
                Review Bookings
              </Link>
            </div>
          </div>

          {/* Recent Activity Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg">Recent Orders</h2>
                <Link to="/admin/orders" className="text-xs font-semibold text-emerald-700 hover:underline">
                  View All
                </Link>
              </div>
              <div className="space-y-2.5">
                {summary.recentOrders.map((o: any) => (
                  <div
                    key={o._id}
                    className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold">{o.orderNumber}</p>
                      <p className="text-stone-500">{o.customerSnapshot?.name} • {formatDate(o.createdAt)}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="font-bold">{formatCurrency(o.totalAmount)}</p>
                      <OrderStatusBadge status={o.orderStatus} />
                    </div>
                  </div>
                ))}
                {summary.recentOrders.length === 0 && (
                  <p className="text-xs text-stone-500">No orders placed yet.</p>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg">Recent Advance Bookings</h2>
                <Link to="/admin/bookings" className="text-xs font-semibold text-emerald-700 hover:underline">
                  View All
                </Link>
              </div>
              <div className="space-y-2.5">
                {summary.recentBookings.map((b: any) => (
                  <div
                    key={b._id}
                    className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold">{b.bookingNumber} • {b.customerName}</p>
                      <p className="text-stone-500">
                        {b.productName} × {b.quantity} • Due {formatDate(b.preferredDeliveryDate)}
                      </p>
                    </div>
                    <BookingStatusBadge status={b.status} />
                  </div>
                ))}
                {summary.recentBookings.length === 0 && (
                  <p className="text-xs text-stone-500">No advance bookings yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Low Stock Quick List */}
          {summary.lowStockItems.length > 0 && (
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5">
              <div className="flex items-center gap-2 mb-3">
                <Package className="w-5 h-5 text-amber-600" />
                <h2 className="font-display font-bold text-lg">Low Stock Alerts</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {summary.lowStockItems.map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20 text-xs"
                  >
                    <p className="font-bold">{item.productName}</p>
                    <p className="text-stone-500">{item.qualityName}</p>
                    <p className="mt-1 text-amber-800 dark:text-amber-300 font-semibold">
                      Remaining: {item.stock} (Threshold: {item.threshold})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
};

