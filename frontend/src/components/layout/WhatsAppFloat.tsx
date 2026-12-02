import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

export const WhatsAppFloat: React.FC = () => {
  const { settings } = useSettings();
  const href = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.farmName}, I would like to enquire about ordering or booking poultry products.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline text-sm font-semibold">WhatsApp Farm</span>
    </a>
  );
};

