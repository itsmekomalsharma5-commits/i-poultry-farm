import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import { productApi } from '../../api/productApi';
import type { CategorySlug, Product } from '../../types';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatCurrency, getCategoryLabel, resolveImageUrl } from '../../utils/formatters';

interface VariantForm {
  _id?: string;
  qualityName: string;
  qualityBadge: string;
  price: number;
  trayPrice: string;
  weight: string;
  stock: number;
  lowStockThreshold: number;
  allowAdvanceBooking: boolean;
  notes: string;
}

const emptyVariant = (): VariantForm => ({
  qualityName: 'Grade A',
  qualityBadge: 'Grade A',
  price: 100,
  trayPrice: '',
  weight: '',
  stock: 50,
  lowStockThreshold: 15,
  allowAdvanceBooking: true,
  notes: '',
});

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    categorySlug: 'chicks' as CategorySlug,
    breedOrType: '',
    unit: 'per chick' as Product['unit'],
    shortDescription: '',
    description: '',
    imageUrl: '/images/chicks.jpg',
    age: '',
    vaccinationInfo: '',
    trayQuantity: '',
    feedType: '',
    feedStage: '',
    brand: '',
    packSize: '',
    isFeatured: false,
    isActive: true,
    qualityVariants: [emptyVariant()],
  });

  const { showToast } = useToast();

  const loadProducts = () => {
    setLoading(true);
    productApi
      .getProducts({ includeInactive: true })
      .then((res) => setProducts(res.products))
      .catch((err: any) => showToast(err?.message || 'Could not load products', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      name: '',
      categorySlug: 'chicks',
      breedOrType: '',
      unit: 'per chick',
      shortDescription: '',
      description: '',
      imageUrl: '/images/chicks.jpg',
      age: '',
      vaccinationInfo: '',
      trayQuantity: '',
      feedType: '',
      feedStage: '',
      brand: '',
      packSize: '',
      isFeatured: false,
      isActive: true,
      qualityVariants: [emptyVariant()],
    });
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      categorySlug: p.categorySlug,
      breedOrType: p.breedOrType || '',
      unit: p.unit,
      shortDescription: p.shortDescription || '',
      description: p.description,
      imageUrl: p.images?.[0]?.url || '/images/hero-farm.jpg',
      age: p.age || '',
      vaccinationInfo: p.vaccinationInfo || '',
      trayQuantity: p.trayQuantity ? String(p.trayQuantity) : '',
      feedType: p.feedType || '',
      feedStage: p.feedStage || '',
      brand: p.brand || '',
      packSize: p.packSize || '',
      isFeatured: p.isFeatured,
      isActive: p.isActive,
      qualityVariants: p.qualityVariants.map((v) => ({
        _id: v._id,
        qualityName: v.qualityName,
        qualityBadge: v.qualityBadge || '',
        price: v.price,
        trayPrice: v.trayPrice != null ? String(v.trayPrice) : '',
        weight: v.weight || '',
        stock: v.stock,
        lowStockThreshold: v.lowStockThreshold ?? 15,
        allowAdvanceBooking: v.allowAdvanceBooking,
        notes: v.notes || '',
      })),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await productApi.uploadImage(file, form.name || 'Poultry product');
      setForm((prev) => ({ ...prev, imageUrl: res.image.url }));
      showToast(`Image uploaded (${res.storage})`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: any = {
        name: form.name,
        categorySlug: form.categorySlug,
        breedOrType: form.breedOrType,
        unit: form.unit,
        shortDescription: form.shortDescription,
        description: form.description,
        images: form.imageUrl ? [{ url: form.imageUrl, alt: form.name }] : [],
        age: form.age,
        vaccinationInfo: form.vaccinationInfo,
        trayQuantity: form.trayQuantity ? Number(form.trayQuantity) : null,
        feedType: form.feedType,
        feedStage: form.feedStage,
        brand: form.brand,
        packSize: form.packSize,
        isFeatured: form.isFeatured,
        isActive: form.isActive,
        qualityVariants: form.qualityVariants.map((v) => ({
          ...(v._id ? { _id: v._id } : {}),
          qualityName: v.qualityName,
          qualityBadge: v.qualityBadge || v.qualityName,
          price: Number(v.price),
          trayPrice: v.trayPrice !== '' ? Number(v.trayPrice) : null,
          weight: v.weight,
          stock: Number(v.stock),
          lowStockThreshold: Number(v.lowStockThreshold),
          allowAdvanceBooking: v.allowAdvanceBooking,
          isAvailable: Number(v.stock) > 0,
          notes: v.notes,
        })),
      };

      if (editingId) {
        await productApi.updateProduct(editingId, payload);
        showToast('Product updated!', 'success');
      } else {
        await productApi.createProduct(payload);
        showToast('Product created!', 'success');
      }
      setModalOpen(false);
      loadProducts();
    } catch (err: any) {
      showToast(err.message || 'Could not save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await productApi.deleteProduct(deleteTarget._id);
      showToast('Product deleted', 'info');
      setDeleteTarget(null);
      loadProducts();
    } catch (err: any) {
      showToast(err.message || 'Could not delete product', 'error');
    }
  };

  return (
    <AdminLayout
      title="Product & Quality Management"
      subtitle="Add products, configure multiple quality grades, pricing, and images"
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4" /> Add New Product
          </button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[760px]">
              <thead className="border-b border-stone-200 dark:border-stone-800 text-stone-500 text-xs uppercase">
                <tr>
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Quality Grades & Prices</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-stone-50/70 dark:hover:bg-stone-800/40">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(p.images?.[0]?.url)}
                          alt={p.name}
                          className="w-12 h-10 rounded-lg object-cover bg-stone-100"
                        />
                        <div>
                          <p className="font-bold text-stone-900 dark:text-white">{p.name}</p>
                          <p className="text-xs text-stone-500">{p.unit}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">{getCategoryLabel(p.categorySlug)}</td>
                    <td className="py-3.5 px-4 space-y-1">
                      {p.qualityVariants.map((v) => (
                        <div key={v._id} className="text-xs">
                          <span className="font-semibold">{v.qualityName}:</span>{' '}
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                            {formatCurrency(v.price)}
                          </span>
                        </div>
                      ))}
                    </td>
                    <td className="py-3.5 px-4 space-y-1">
                      {p.qualityVariants.map((v) => (
                        <div key={v._id} className="text-xs">
                          {v.stock} <span className="text-stone-400">(Future: {v.reservedFutureStock || 0})</span>
                        </div>
                      ))}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${p.isActive
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-stone-200 text-stone-600'
                          }`}
                      >
                        {p.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(p)}
                        className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
                        title="Edit product"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(p)}
                        className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto border border-stone-200 dark:border-stone-800 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl">
                {editingId ? 'Edit Product' : 'Add New Poultry Product'}
              </h2>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1">Product Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1">Category</label>
                  <select
                    value={form.categorySlug}
                    onChange={(e) => setForm({ ...form, categorySlug: e.target.value as CategorySlug })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  >
                    <option value="chicks">Chicks</option>
                    <option value="chicken">Chicken</option>
                    <option value="eggs">Eggs</option>
                    <option value="poultry-feed">Poultry Feed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1">Breed / Type</label>
                  <input
                    value={form.breedOrType}
                    onChange={(e) => setForm({ ...form, breedOrType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1">Pricing Unit</label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value as Product['unit'] })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  >
                    <option value="per chick">per chick</option>
                    <option value="per bird">per bird</option>
                    <option value="per kg">per kg</option>
                    <option value="per egg">per egg</option>
                    <option value="per tray">per tray</option>
                    <option value="per bag">per bag</option>
                  </select>
                </div>
              </div>

              {/* Category-specific fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  placeholder="Chick Age (if Chicks)"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                />
                <input
                  placeholder="Vaccination Info (if Chicks)"
                  value={form.vaccinationInfo}
                  onChange={(e) => setForm({ ...form, vaccinationInfo: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                />
                <input
                  type="number"
                  placeholder="Tray Qty (e.g. 30 for Eggs)"
                  value={form.trayQuantity}
                  onChange={(e) => setForm({ ...form, trayQuantity: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                />
                <input
                  placeholder="Brand (if Feed)"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                />
                <select
                  value={form.feedStage}
                  onChange={(e) => setForm({ ...form, feedStage: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                >
                  <option value="">Feed Stage (Optional)</option>
                  <option value="Pre-Starter">Pre-Starter</option>
                  <option value="Starter">Starter</option>
                  <option value="Grower">Grower</option>
                  <option value="Finisher">Finisher</option>
                  <option value="Layer">Layer</option>
                </select>
                <input
                  placeholder="Feed Type (Mash / Pellet / Crumble)"
                  value={form.feedType}
                  onChange={(e) => setForm({ ...form, feedType: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                />
              </div>

              {/* Image Upload */}
              <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800 space-y-2">
                <label className="block text-xs font-semibold text-stone-500">Product Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="Image URL or upload file"
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Image'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <textarea
                required
                rows={3}
                placeholder="Full product description..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
              />

              {/* Quality Variants */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm">Quality Grades & Price Variations</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, qualityVariants: [...form.qualityVariants, emptyVariant()] })
                    }
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    + Add Quality Level
                  </button>
                </div>

                {form.qualityVariants.map((v, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-2.5 bg-stone-50/70 dark:bg-stone-800/60"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-stone-500">Quality Option #{idx + 1}</span>
                      {form.qualityVariants.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              qualityVariants: form.qualityVariants.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <input
                        required
                        placeholder="Quality Name (e.g. Grade A+)"
                        value={v.qualityName}
                        onChange={(e) => {
                          const next = [...form.qualityVariants];
                          next[idx].qualityName = e.target.value;
                          setForm({ ...form, qualityVariants: next });
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                      />
                      <input
                        type="number"
                        required
                        min={0}
                        placeholder="Price (₹)"
                        value={v.price}
                        onChange={(e) => {
                          const next = [...form.qualityVariants];
                          next[idx].price = Number(e.target.value);
                          setForm({ ...form, qualityVariants: next });
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder="Stock Qty"
                        value={v.stock}
                        onChange={(e) => {
                          const next = [...form.qualityVariants];
                          next[idx].stock = Number(e.target.value);
                          setForm({ ...form, qualityVariants: next });
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                      />
                      <input
                        placeholder="Weight (e.g. 2.0 kg / 50 kg)"
                        value={v.weight}
                        onChange={(e) => {
                          const next = [...form.qualityVariants];
                          next[idx].weight = e.target.value;
                          setForm({ ...form, qualityVariants: next });
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="Tray Price (Eggs only)"
                        value={v.trayPrice}
                        onChange={(e) => {
                          const next = [...form.qualityVariants];
                          next[idx].trayPrice = e.target.value;
                          setForm({ ...form, qualityVariants: next });
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs"
                      />
                      <label className="inline-flex items-center gap-1.5 text-xs px-2">
                        <input
                          type="checkbox"
                          checked={v.allowAdvanceBooking}
                          onChange={(e) => {
                            const next = [...form.qualityVariants];
                            next[idx].allowAdvanceBooking = e.target.checked;
                            setForm({ ...form, qualityVariants: next });
                          }}
                        />
                        Allow Pre-Booking
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Show in Featured Products
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Product Active on Storefront
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Product"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};

