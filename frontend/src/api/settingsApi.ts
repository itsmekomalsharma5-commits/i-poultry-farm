import { apiRequest } from './client';
import type { FarmSettings } from '../types';

export const settingsApi = {
  getPublicSettings: () => apiRequest<{ settings: FarmSettings }>('/settings/public'),
  submitContact: (payload: {
    name: string;
    phone: string;
    email?: string;
    subject: string;
    message: string;
  }) =>
    apiRequest<{ message: string }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

