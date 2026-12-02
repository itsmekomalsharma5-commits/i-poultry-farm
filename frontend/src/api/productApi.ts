import { apiRequest } from './client';
import type { Category, Product } from '../types';

export interface ProductFilterParams {
  category?: string;
  search?: string;
  quality?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
  featured?: boolean;
  sort?: string;
  includeInactive?: boolean;
}

export const productApi = {
  getCategories: () => apiRequest<{ categories: Category[] }>('/categories'),

  getProducts: (params: ProductFilterParams = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== false) {
        query.set(k, String(v));
      }
    });
    const qs = query.toString();
    return apiRequest<{ count: number; products: Product[] }>(`/products${qs ? `?${qs}` : ''}`);
  },

  getProduct: (idOrSlug: string) =>
    apiRequest<{ product: Product }>(`/products/${encodeURIComponent(idOrSlug)}`),

  createProduct: (payload: Partial<Product>) =>
    apiRequest<{ product: Product; message: string }>('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProduct: (id: string, payload: Partial<Product>) =>
    apiRequest<{ product: Product; message: string }>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteProduct: (id: string) =>
    apiRequest<{ message: string }>(`/products/${id}`, {
      method: 'DELETE',
    }),

  uploadImage: (file: File, alt = '') => {
    const formData = new FormData();
    formData.append('image', file);
    if (alt) formData.append('alt', alt);
    return apiRequest<{ image: { url: string; publicId: string; alt: string }; storage: string }>(
      '/products/upload-image',
      {
        method: 'POST',
        body: formData,
        isFormData: true,
      }
    );
  },
};

