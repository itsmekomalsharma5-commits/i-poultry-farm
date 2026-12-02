import { apiRequest } from './client';
import type { Order } from '../types';

export const orderApi = {
  createOrder: (payload: {
    items: {
      productId: string;
      qualityVariantId: string;
      quantity: number;
      purchaseMode: 'unit' | 'tray';
    }[];
    fulfillmentType: 'delivery' | 'pickup';
    deliveryAddress?: Record<string, string>;
    preferredDate?: string;
    preferredTimeSlot?: string;
    paymentMethod: 'cod' | 'cash_at_farm' | 'razorpay';
    idempotencyKey?: string;
    notes?: string;
  }) =>
    apiRequest<{ order: Order; deduplicated: boolean; message: string }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMyOrders: () => apiRequest<{ orders: Order[] }>('/orders/my'),

  getOrderById: (id: string) => apiRequest<{ order: Order }>(`/orders/${id}`),

  getPaymentConfig: () =>
    apiRequest<{
      config: { razorpayEnabled: boolean; mode: string; keyId: string | null; message: string };
    }>('/payments/config'),

  createRazorpayOrder: (orderId: string) =>
    apiRequest<{
      razorpayOrderId: string;
      amount: number;
      currency: string;
      keyId: string;
      isTestMode: boolean;
    }>('/payments/razorpay/create-order', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    }),

  verifyRazorpayPayment: (payload: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) =>
    apiRequest<{ order: Order; message: string }>('/payments/razorpay/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

