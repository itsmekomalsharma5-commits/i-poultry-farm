import React, { useEffect, useState } from 'react';
import { AlertTriangle, History, Sliders } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import type { Product } from '../../types';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDateTime } from '../../utils/formatters';

export const AdminInventoryPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [adjustTarget, setAdjustTarget] = useState<{
    productId: string;
    productName: string;
    variantId: string;
    qualityName: string;
    currentImmediate: number;
    currentFuture: number;
  } | null>(null);

  const [stockType, setStockType] = useState<'immediate' | 'future_booking'>('immediate');
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'subtract' | 'set'>('add');
  const [amount, setAmount] = useState(10);
  const [note, setNote] = useState('');

  const { showToast } = useToast();

  const loadData = () => {
    setLoading(true);
    adminApi
      .getInventory()
      .then((res) => {
        setProducts(res.products);
        setHistory(res.history);
      })
      .catch((err: any) => showToast(err?.message || 'Could not load inventory', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    try {
      await adminApi.adjustInventory({
        productId: adjustTarget.productId,
        variantId: adjustTarget.variantId,
        stockType,
        adjustmentType,
        amount: Number(amount),
        reason: adjustmentType === 'add' ? 'restock' : 'manual_adjustment',
        note,
      });
      showToast('Inventory updated and logged', 'success');
      setAdjustTarget(null);
      setNote('');
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Could not adjust stock', 'error');
    }
  };

  return (
    <AdminLayout
      title="Inventory Management"
      subtitle="Separate immediate stock & future booking allocations with full stock history"
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-8">
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[760px]">
              <thead className="border-b border-stone-200 dark:border-stone-800 text-stone-500 text-xs uppercase">
                <tr>
                  <th className="py-3 px-4">Product & Quality</th>
                  <th className="py-3 px-4">Immediate Stock</th>
                  <th className="py-3 px-4">Reserved Future Booking Stock</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {products.flatMap((p) =>
                  p.qualityVariants.map((v) => {
                    const isOut = v.stock === 0;
                    const isLow = !isOut && v.stock <= (v.lowStockThreshold ?? 15);
                    return (
                      <tr key={`${p._id}-${v._id}`}>
                        <td className="py-3 px-4">
                          <p className="font-bold">{p.name}</p>
                          <p className="text-xs text-stone-500">{v.qualityName} ({p.unit})</p>
                        </td>
                        <td className="py-3 px-4 font-display font-bold text-base">{v.stock}</td>
                        <td className="py-3 px-4 font-semibold text-amber-700 dark:text-amber-400">
                          {v.reservedFutureStock || 0}
                        </td>
                        <td className="py-3 px-4">
                          {isOut ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                              <AlertTriangle className="w-3 h-3" /> Out of Stock
                            </span>
                          ) : isLow ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                              <AlertTriangle className="w-3 h-3" /> Low Stock
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                              Healthy
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() =>
                              setAdjustTarget({
                                productId: p._id,
                                productName: p.name,
                                variantId: v._id,
                                qualityName: v.qualityName,
                                currentImmediate: v.stock,
                                currentFuture: v.reservedFutureStock || 0,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
                          >
                            <Sliders className="w-3.5 h-3.5" /> Update Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Inventory History Log */}
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-emerald-700" />
              <h2 className="font-display font-bold text-lg">Recent Stock History</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[680px]">
                <thead className="border-b border-stone-200 dark:border-stone-800 text-stone-500">
                  <tr>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Product / Quality</th>
                    <th className="py-2.5 px-3">Pool</th>
                    <th className="py-2.5 px-3">Change</th>
                    <th className="py-2.5 px-3">Prev → New</th>
                    <th className="py-2.5 px-3">Reason / Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {history.map((h) => (
                    <tr key={h._id}>
                      <td className="py-2.5 px-3 text-stone-500">{formatDateTime(h.createdAt)}</td>
                      <td className="py-2.5 px-3 font-semibold">
                        {h.productName} ({h.qualityName})
                      </td>
                      <td className="py-2.5 px-3 capitalize">{h.stockType.replace('_', ' ')}</td>
                      <td
                        className={`py-2.5 px-3 font-bold ${
                          h.changeAmount >= 0 ? 'text-emerald-600' : 'text-red-600'
                        }`}
                      >
                        {h.changeAmount >= 0 ? `+${h.changeAmount}` : h.changeAmount}
                      </td>
                      <td className="py-2.5 px-3">
                        {h.previousStock} → <strong>{h.newStock}</strong>
                      </td>
                      <td className="py-2.5 px-3 text-stone-500">
                        {h.reason} {h.note ? `• ${h.note}` : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <form
            onSubmit={handleAdjustSubmit}
            className="bg-white dark:bg-stone-900 rounded-3xl max-w-md w-full p-6 space-y-4 border border-stone-200 dark:border-stone-800"
          >
            <h3 className="font-display font-bold text-lg">
              Update Stock — {adjustTarget.productName}
            </h3>
            <p className="text-xs text-stone-500">
              {adjustTarget.qualityName} • Immediate: {adjustTarget.currentImmediate} • Future Reserved:{' '}
              {adjustTarget.currentFuture}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Inventory Pool</label>
                <select
                  value={stockType}
                  onChange={(e) => setStockType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                >
                  <option value="immediate">Immediate Sale Stock</option>
                  <option value="future_booking">Future Booking Stock</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Action</label>
                <select
                  value={adjustmentType}
                  onChange={(e) => setAdjustmentType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                >
                  <option value="add">Add Stock (+)</option>
                  <option value="subtract">Subtract (-)</option>
                  <option value="set">Set Exact Qty</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Quantity</label>
              <input
                type="number"
                min={0}
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />
            </div>
            <input
              placeholder="Reason / Note (e.g., New morning egg collection)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
              >
                Apply Stock Update
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};

