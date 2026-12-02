import React from 'react';
import { Link } from 'react-router-dom';
import { X, Scale } from 'lucide-react';
import type { Product } from '../../types';
import { formatCurrency, getCategoryLabel, resolveImageUrl } from '../../utils/formatters';

interface ProductComparisonModalProps {
  products: Product[];
  open: boolean;
  onClose: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export const ProductComparisonModal: React.FC<ProductComparisonModalProps> = ({
  products,
  open,
  onClose,
  onRemove,
  onClear,
}) => {
  if (!open || products.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-hidden border border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col">
        <div className="px-6 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <h2 className="font-display font-bold text-xl text-stone-900 dark:text-white">
              Product Quality & Price Comparison ({products.length})
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClear}
              className="text-xs font-semibold text-stone-500 hover:text-red-600"
            >
              Clear All
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-auto p-6">
          <table className="w-full text-sm border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800">
                <th className="text-left py-3 px-3 text-stone-500 font-semibold w-36">Attribute</th>
                {products.map((p) => (
                  <th key={p._id} className="text-left py-3 px-3 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <img
                          src={resolveImageUrl(p.images?.[0]?.url)}
                          alt={p.name}
                          className="w-24 h-16 object-cover rounded-xl mb-2"
                        />
                        <Link
                          to={`/products/${p.slug}`}
                          onClick={onClose}
                          className="font-display font-bold text-stone-900 dark:text-white hover:text-emerald-700"
                        >
                          {p.name}
                        </Link>
                      </div>
                      <button
                        onClick={() => onRemove(p._id)}
                        className="text-stone-400 hover:text-red-500"
                        title="Remove from comparison"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              <tr>
                <td className="py-3 px-3 font-semibold text-stone-500">Category</td>
                {products.map((p) => (
                  <td key={p._id} className="py-3 px-3">{getCategoryLabel(p.categorySlug)}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-stone-500">Breed / Type</td>
                {products.map((p) => (
                  <td key={p._id} className="py-3 px-3">{p.breedOrType || p.brand || 'Farm Standard'}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-stone-500">Quality Grades</td>
                {products.map((p) => (
                  <td key={p._id} className="py-3 px-3 space-y-1.5">
                    {p.qualityVariants.map((v) => (
                      <div
                        key={v._id}
                        className="p-2 rounded-xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200/60 dark:border-stone-700"
                      >
                        <div className="font-semibold text-xs text-emerald-800 dark:text-emerald-300">
                          {v.qualityName}
                        </div>
                        <div className="text-xs text-stone-600 dark:text-stone-300">
                          Price: <strong className="text-stone-900 dark:text-white">{formatCurrency(v.price)}</strong> {p.unit}
                          {v.trayPrice ? ` | Tray: ${formatCurrency(v.trayPrice)}` : ''}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {v.weight ? `Weight: ${v.weight} • ` : ''}
                          Stock: {v.stock > 0 ? `${v.stock} available` : 'Out of stock (Pre-Book)'}
                        </div>
                      </div>
                    ))}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-stone-500">Extra Specs</td>
                {products.map((p) => (
                  <td key={p._id} className="py-3 px-3 text-xs text-stone-600 dark:text-stone-300">
                    {p.vaccinationInfo && <p>Vaccination: {p.vaccinationInfo}</p>}
                    {p.age && <p>Age: {p.age}</p>}
                    {p.feedStage && <p>Feed Stage: {p.feedStage} ({p.feedType})</p>}
                    {p.trayQuantity && <p>Tray Size: {p.trayQuantity} eggs</p>}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-stone-500">Action</td>
                {products.map((p) => (
                  <td key={p._id} className="py-3 px-3">
                    <Link
                      to={`/products/${p.slug}`}
                      onClick={onClose}
                      className="inline-block px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                    >
                      Select & Order
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

