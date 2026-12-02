import { apiRequest } from './client';
import type { AdvanceBooking, FarmSettings, Order, Product, User } from '../types';

export const adminApi = {
  getDashboard: () =>
    apiRequest<{
      summary: {
        totalOrders: number;
        todaysOrders: number;
        totalCustomers: number;
        totalBookings: number;
        pendingBookings: number;
        totalProducts: number;
        lowStockCount: number;
        outOfStockCount: number;
        lowStockItems: any[];
        outOfStockItems: any[];
        totalRevenue: number;
        paidRevenue: number;
        recentOrders: Order[];
        recentBookings: AdvanceBooking[];
      };
    }>('/reports/dashboard'),

  getReports: (days = 30) => apiRequest<{ reports: any }>(`/reports?days=${days}`),

  getOrders: (params: { status?: string; search?: string; dateFrom?: string; dateTo?: string } = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, v);
    });
    const qs = query.toString();
    return apiRequest<{ orders: Order[] }>(`/orders/admin/all${qs ? `?${qs}` : ''}`);
  },

  updateOrder: (id: string, payload: { orderStatus?: string; paymentStatus?: string; note?: string }) =>
    apiRequest<{ order: Order; message: string }>(`/orders/admin/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getBookings: (params: { status?: string; search?: string } = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, v);
    });
    const qs = query.toString();
    return apiRequest<{ bookings: AdvanceBooking[] }>(`/bookings/admin/all${qs ? `?${qs}` : ''}`);
  },

  updateBooking: (
    id: string,
    payload: {
      status?: string;
      internalAdminNotes?: string;
      expectedAvailableDate?: string | null;
      allocateFutureStock?: boolean;
    }
  ) =>
    apiRequest<{ booking: AdvanceBooking; message: string }>(`/bookings/admin/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getInventory: () => apiRequest<{ products: Product[]; history: any[] }>('/inventory'),

  adjustInventory: (payload: {
    productId: string;
    variantId: string;
    stockType: 'immediate' | 'future_booking';
    adjustmentType: 'set' | 'add' | 'subtract';
    amount: number;
    reason?: string;
    note?: string;
  }) =>
    apiRequest<{ product: Product; message: string }>('/inventory/adjust', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getCustomers: (search = '') =>
    apiRequest<{ customers: (User & { ordersCount: number; bookingsCount: number; totalSpent: number })[] }>(
      `/customers/admin/all${search ? `?search=${encodeURIComponent(search)}` : ''}`
    ),

  getCustomerDetails: (id: string) =>
    apiRequest<{ customer: User; orders: Order[]; bookings: AdvanceBooking[]; addresses: any[] }>(
      `/customers/admin/${id}`
    ),

  updateCustomer: (id: string, payload: { isActive?: boolean; name?: string; phone?: string }) =>
    apiRequest<{ customer: User; message: string }>(`/customers/admin/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getSettings: () => apiRequest<{ settings: FarmSettings }>('/settings/admin'),

  updateSettings: (payload: Partial<FarmSettings>) =>
    apiRequest<{ settings: FarmSettings; message: string }>('/settings/admin', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getContactInquiries: () => apiRequest<{ inquiries: any[] }>('/contact/admin'),
};

