import { apiRequest } from './client';
import type { Address } from '../types';

export const customerApi = {
  getAddresses: () => apiRequest<{ addresses: Address[] }>('/customers/addresses'),

  addAddress: (payload: Omit<Address, '_id'>) =>
    apiRequest<{ address: Address; message: string }>('/customers/addresses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAddress: (id: string, payload: Omit<Address, '_id'>) =>
    apiRequest<{ address: Address; message: string }>(`/customers/addresses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteAddress: (id: string) =>
    apiRequest<{ message: string }>(`/customers/addresses/${id}`, {
      method: 'DELETE',
    }),
};

