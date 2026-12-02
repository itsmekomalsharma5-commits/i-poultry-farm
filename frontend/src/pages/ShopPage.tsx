import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Scale, RotateCcw } from 'lucide-react';
import { productApi } from '../api/productApi';
import type { Product } from '../types';
import { ProductCard } from '../components/products/ProductCard';
import { ProductComparisonModal } from '../components/products/ProductComparisonModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

interface CatalogBrowserProps {
  fixedCategory?: 'chicks' | 'chicken' | 'eggs' | 'poultry-feed';
  title: string;
  subtitle: string;
  bannerImage?: string;
  highlights?: string[];
}

export const CatalogBrowser: React.FC<CatalogBrowserProps> = ({
  fixedCategory,
  title,
  subtitle,
  bannerImage,
  highlights = [],
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState<string>(fixedCategory || searchParams.get('category') || 'all');
  const [quality, setQuality] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('newest');

  const [compareList, setCompareList] = useState<Product[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    if (fixedCategory) setCategory(fixedCategory);
  }, [fixedCategory]);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    productApi
      .getProducts({
        category: fixedCategory || category,
        search,
        quality,
        minPrice,
        maxPrice,
        inStock: inStockOnly,
        sort,
      })
      .then((res) => {
        if (active) setProducts(res.products);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fixedCategory, category, search, quality, minPrice, maxPrice, inStockOnly, sort]);

  const toggleCompare = (product: Product) => {
    setCompareList((prev) => {
      const exists = prev.some((p) => p._id === product._id);
      if (exists) return prev.filter((p) => p._id !== product._id);
      if (prev.length >= 4) return [...prev.slice(1), product];
      return [...prev, product];
    });
  };

  const resetFilters = () => {
    setSearch('');
    if (!fixedCategory) setCategory('all');
    setQuality('all');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSort('newest');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-emerald-950 text-white p-8 sm:p-10">
        {bannerImage && (
          <img
            src={bannerImage}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
        )}
        <div className="relative max-w-3xl space-y-3">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl">{title}</h1>
          <p className="text-sm sm:text-base text-emerald-100/90">{subtitle}</p>
          {highlights.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {highlights.map((h) => (
                <span
                  key={h}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/20 border border-amber-300/30 text-amber-200"
                >
                  {h}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-800 dark:text-stone-100">
            <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
            Filter & Sort Products
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-emerald-700"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search breed, feed stage, brand..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {!fixedCategory && (
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 text-sm rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800"
            >
              <option value="all">All Categories</option>
              <option value="chicks">Chicks</option>
              <option value="chicken">Chicken</option>
              <option value="eggs">Eggs</option>
              <option value="poultry-feed">Poultry Feed</option>
            </select>
          )}

          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800"
          >
            <option value="all">All Quality Grades</option>
            <option value="grade a">Grade A / A+</option>
            <option value="premium">Premium / Pro</option>
            <option value="organic">Organic / Free-Range</option>
            <option value="standard">Standard Farm</option>
          </select>

          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-1/2 px-2.5 py-2 text-sm rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800"
            />
            <input
              type="number"
              min="0"
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-1/2 px-2.5 py-2 text-sm rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 dark:text-stone-300 cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
            />
            Show immediately available stock only (uncheck to see Pre-Bookable batches)
          </label>
          <span className="text-xs text-stone-500 font-medium">{products.length} products found</span>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <LoadingSpinner />
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 space-y-3">
          <p className="font-display font-bold text-lg text-stone-800 dark:text-white">
            No matching poultry products found
          </p>
          <p className="text-sm text-stone-500">Try clearing filters or search keywords.</p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              isCompared={compareList.some((c) => c._id === product._id)}
              onToggleCompare={toggleCompare}
            />
          ))}
        </div>
      )}

      {/* Floating Comparison Bar */}
      {compareList.length > 0 && (
        <div className="fixed bottom-5 right-5 z-40 bg-emerald-950 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-emerald-800 flex items-center gap-4 animate-fade-up">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-amber-300" />
            <span className="text-sm font-semibold">
              {compareList.length} product{compareList.length > 1 ? 's' : ''} selected
            </span>
          </div>
          <button
            onClick={() => setCompareOpen(true)}
            className="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold transition-colors"
          >
            Compare Quality & Price
          </button>
        </div>
      )}

      <ProductComparisonModal
        products={compareList}
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => setCompareList((prev) => prev.filter((p) => p._id !== id))}
        onClear={() => {
          setCompareList([]);
          setCompareOpen(false);
        }}
      />
    </div>
  );
};

export const ShopPage: React.FC = () => (
  <CatalogBrowser
    title="All Poultry Farm Products"
    subtitle="Compare quality grades, breeds, weights, and stock levels across chicks, live chickens, farm eggs, and poultry feed."
    bannerImage="/images/hero-farm.jpg"
    highlights={['Transparent Quality Grades', 'Immediate Purchase & Advance Booking', 'Side-by-Side Comparison']}
  />
);

