import { apiRequest } from './client';
import type { AdvanceBooking } from '../types';

export const bookingApi = {
  createBooking: (payload: {
    productId: string;
    qualityVariantId: string;
    quantity: number;
    preferredBookingDate: string;
    preferredDeliveryDate: string;
    preferredTimeSlot: string;
    fulfillmentType: 'delivery' | 'pickup';
    customerName: string;
    phone: string;
    address: string;
    notes?: string;
  }) =>
    apiRequest<{ booking: AdvanceBooking; message: string }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMyBookings: () => apiRequest<{ bookings: AdvanceBooking[] }>('/bookings/my'),

  getBookingById: (id: string) => apiRequest<{ booking: AdvanceBooking }>(`/bookings/${id}`),

  cancelMyBooking: (id: string) =>
    apiRequest<{ booking: AdvanceBooking; message: string }>(`/bookings/my/${id}/cancel`, {
      method: 'PUT',
    }),
};

