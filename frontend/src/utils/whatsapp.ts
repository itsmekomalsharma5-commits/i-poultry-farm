export const buildWhatsAppUrl = (whatsappNumber: string, message: string) => {
  const digits = String(whatsappNumber || '919876543210').replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
};

