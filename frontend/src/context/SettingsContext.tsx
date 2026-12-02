import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { settingsApi } from '../api/settingsApi';
import type { FarmSettings } from '../types';

const DEFAULT_SETTINGS: FarmSettings = {
  farmName: 'GreenFeather Poultry Farm',
  tagline: 'Healthy Poultry. Fresh Products. Trusted Quality.',
  phone: '+91 98765 43210',
  whatsappNumber: '919876543210',
  email: 'contact@greenfeatherfarm.com',
  address: 'Plot 42, Sunrise Agri Valley Road, Greenbelt District, State 411045',
  businessHours: 'Mon - Sun: 6:30 AM - 7:30 PM',
  googleMapsEmbedUrl: '',
  googleMapsLink: 'https://maps.google.com/?q=Poultry+Farm',
  deliveryFee: 60,
  freeDeliveryThreshold: 1500,
  allowAdvanceBookingForOutOfStock: true,
  socialLinks: {},
  razorpayEnabled: false,
};

interface SettingsContextValue {
  settings: FarmSettings;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<FarmSettings>(DEFAULT_SETTINGS);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await settingsApi.getPublicSettings();
      if (res.settings) setSettings(res.settings);
    } catch {
      // Retain defaults if API not reachable yet
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
};

