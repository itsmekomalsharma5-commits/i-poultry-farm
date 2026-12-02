export const formatCurrency = (amount: number | undefined | null) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
};

export const formatDate = (dateStr?: string | Date | null) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateStr?: string | Date | null) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getCategoryLabel = (slug: string) => {
  const map: Record<string, string> = {
    chicks: 'Chicks',
    chicken: 'Chicken',
    eggs: 'Eggs',
    'poultry-feed': 'Poultry Feed',
  };
  return map[slug] || slug;
};

export const getOrderStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    ready_for_pickup: 'Ready for Pickup',
    out_for_delivery: 'Out for Delivery',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return map[status] || status;
};

export const resolveImageUrl = (url?: string) => {
  if (!url) return '/images/hero-farm.jpg';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/images/')) {
    return url;
  }
  const apiBase = import.meta.env.VITE_API_URL || '';
  if (url.startsWith('/uploads/') && apiBase.startsWith('http')) {
    const origin = apiBase.replace(/\/api\/?$/, '');
    return `${origin}${url}`;
  }
  return url;
};

