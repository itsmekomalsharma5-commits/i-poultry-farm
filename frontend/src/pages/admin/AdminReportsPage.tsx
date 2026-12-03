import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatCurrency } from '../../utils/formatters';

export const AdminReportsPage: React.FC = () => {
  const [reports, setReports] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    setLoading(true);
    adminApi
      .getReports(days)
      .then((res) => setReports(res.reports))
      .catch(() => setReports(null))
      .finally(() => setLoading(false));
  }, [days]);

  const exportInventoryCsv = () => {
    if (!reports?.inventoryReport) return;
    const rows = [
      ['Product', 'Category', 'Quality', 'Unit', 'Immediate Stock', 'Future Reserved', 'Unit Price', 'Stock Value'],
      ...reports.inventoryReport.map((r: any) => [
        r.productName,
        r.categorySlug,
        r.qualityName,
        r.unit,
        r.immediateStock,
        r.reservedFutureStock,
        r.unitPrice,
        r.stockValue,
      ]),
    ];
    const csv = rows.map((row) => row.map((v: any) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `greenfeather-inventory-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout
      title="Sales, Booking & Inventory Reports"
      subtitle="Daily, monthly, product-wise, booking, inventory, and customer analytics"
    >
      {loading || !reports ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm font-medium"
            >
              <option value={7}>Last 7 Days</option>
              <option value={30}>Last 30 Days</option>
              <option value={90}>Last 90 Days</option>
            </select>
            <button
              onClick={exportInventoryCsv}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
            >
              <Download className="w-4 h-4" /> Export Inventory CSV
            </button>
          </div>

          {/* Daily & Monthly Sales */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-3">
              <h2 className="font-display font-bold text-lg">Daily Sales</h2>
              <div className="space-y-2 text-xs">
                {reports.dailySales.map((d: any) => (
                  <div key={d._id} className="flex justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800">
                    <span className="font-semibold">{d._id}</span>
                    <span>{d.orders} order(s) • <strong>{formatCurrency(d.revenue)}</strong></span>
                  </div>
                ))}
                {reports.dailySales.length === 0 && <p className="text-stone-500">No sales in selected window.</p>}
              </div>
            </div>

            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-3">
              <h2 className="font-display font-bold text-lg">Monthly Sales</h2>
              <div className="space-y-2 text-xs">
                {reports.monthlySales.map((m: any) => (
                  <div key={m._id} className="flex justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800">
                    <span className="font-semibold">{m._id}</span>
                    <span>{m.orders} order(s) • <strong>{formatCurrency(m.revenue)}</strong></span>
                  </div>
                ))}
                {reports.monthlySales.length === 0 && <p className="text-stone-500">No monthly sales recorded yet.</p>}
              </div>
            </div>
          </div>

          {/* Product-Wise & Booking Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-3">
              <h2 className="font-display font-bold text-lg">Product-Wise Sales</h2>
              <div className="space-y-2 text-xs">
                {reports.productWiseSales.map((p: any, idx: number) => (
                  <div key={idx} className="flex justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800">
                    <div>
                      <p className="font-semibold">{p.productName}</p>
                      <p className="text-stone-500">{p.unitsSold} units sold</p>
                    </div>
                    <strong className="text-emerald-700 dark:text-emerald-400">{formatCurrency(p.revenue)}</strong>
                  </div>
                ))}
                {reports.productWiseSales.length === 0 && <p className="text-stone-500">No product sales yet.</p>}
              </div>
            </div>

            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-3">
              <h2 className="font-display font-bold text-lg">Booking Status Report</h2>
              <div className="space-y-2 text-xs">
                {reports.bookingBreakdown.map((b: any) => (
                  <div key={b._id} className="flex justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800">
                    <div>
                      <p className="font-semibold">{b._id}</p>
                      <p className="text-stone-500">{b.count} booking(s) • {b.totalQuantity} units</p>
                    </div>
                    <strong>{formatCurrency(b.estimatedValue)}</strong>
                  </div>
                ))}
                {reports.bookingBreakdown.length === 0 && <p className="text-stone-500">No bookings recorded yet.</p>}
              </div>
            </div>
          </div>

          {/* Inventory Valuation Report */}
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-3 overflow-x-auto">
            <h2 className="font-display font-bold text-lg">Inventory Valuation Report</h2>
            <table className="w-full text-xs text-left min-w-[660px]">
              <thead className="border-b border-stone-200 dark:border-stone-800 text-stone-500">
                <tr>
                  <th className="py-2 px-3">Product</th>
                  <th className="py-2 px-3">Quality</th>
                  <th className="py-2 px-3">Immediate Stock</th>
                  <th className="py-2 px-3">Future Reserved</th>
                  <th className="py-2 px-3">Unit Price</th>
                  <th className="py-2 px-3">Stock Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {reports.inventoryReport.map((r: any, idx: number) => (
                  <tr key={idx}>
                    <td className="py-2 px-3 font-semibold">{r.productName}</td>
                    <td className="py-2 px-3">{r.qualityName}</td>
                    <td className="py-2 px-3">{r.immediateStock}</td>
                    <td className="py-2 px-3">{r.reservedFutureStock}</td>
                    <td className="py-2 px-3">{formatCurrency(r.unitPrice)}</td>
                    <td className="py-2 px-3 font-bold">{formatCurrency(r.stockValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Top Customers Report */}
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-3">
            <h2 className="font-display font-bold text-lg">Top Customer Report</h2>
            <div className="space-y-2 text-xs">
              {reports.customerReport.map((c: any) => (
                <div key={c._id} className="flex justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800">
                  <div>
                    <p className="font-semibold">{c.customerName}</p>
                    <p className="text-stone-500">{c.customerEmail} • {c.ordersCount} orders</p>
                  </div>
                  <strong className="text-emerald-700 dark:text-emerald-400">{formatCurrency(c.totalSpent)}</strong>
                </div>
              ))}
              {reports.customerReport.length === 0 && <p className="text-stone-500">No customer order totals yet.</p>}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

