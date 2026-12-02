export type CategorySlug = 'chicks' | 'chicken' | 'eggs' | 'poultry-feed';

export interface QualityVariant {
  _id: string;
  qualityName: string;
  qualityBadge: string;
  sku?: string;
  price: number;
  trayPrice?: number | null;
  weight?: string;
  stock: number;
  reservedFutureStock: number;
  lowStockThreshold: number;
  allowAdvanceBooking: boolean;
  expectedRestockDate?: string | null;
  isAvailable: boolean;
  notes?: string;
}

export interface ProductImage {
  url: string;
  publicId?: string;
  alt?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  categorySlug: CategorySlug;
  breedOrType?: string;
  unit: 'per chick' | 'per bird' | 'per kg' | 'per egg' | 'per tray' | 'per bag';
  shortDescription?: string;
  description: string;
  images: ProductImage[];
  age?: string;
  vaccinationInfo?: string;
  trayQuantity?: number | null;
  feedType?: string;
  feedStage?: string;
  brand?: string;
  packSize?: string;
  qualityVariants: QualityVariant[];
  isFeatured: boolean;
  isActive: boolean;
  tags?: string[];
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: CategorySlug;
  description: string;
  image: string;
  displayOrder: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  isActive: boolean;
  createdAt?: string;
}

export interface Address {
  _id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  landmark?: string;
  isDefault: boolean;
}

export interface CartItem {
  productId: string;
  productName: string;
  slug: string;
  categorySlug: CategorySlug;
  qualityVariantId: string;
  qualityName: string;
  qualityBadge: string;
  unit: string;
  purchaseMode: 'unit' | 'tray';
  trayQuantity?: number | null;
  unitPrice: number;
  quantity: number;
  maxStock: number;
  image: string;
}

export interface OrderItem {
  _id: string;
  product: string;
  qualityVariantId: string;
  productName: string;
  qualityName: string;
  categorySlug: CategorySlug;
  unit: string;
  purchaseMode: 'unit' | 'tray';
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  image?: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export interface Order {
  _id: string;
  orderNumber: string;
  user: string;
  customerSnapshot: {
    name: string;
    email: string;
    phone: string;
  };
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress?: Omit<Address, '_id' | 'label' | 'isDefault'>;
  preferredDate?: string;
  preferredTimeSlot?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: 'cod' | 'cash_at_farm' | 'razorpay';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: OrderStatus;
  notes?: string;
  statusHistory: { status: string; note: string; updatedAt: string }[];
  createdAt: string;
}

export type BookingStatus =
  | 'Booking Requested'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Out for Delivery'
  | 'Completed'
  | 'Cancelled';

export interface AdvanceBooking {
  _id: string;
  bookingNumber: string;
  user?: string | null;
  product: string | { _id: string; name: string; categorySlug?: string; unit?: string };
  qualityVariantId: string;
  productName: string;
  qualityName: string;
  categorySlug: CategorySlug;
  unit: string;
  quantity: number;
  estimatedUnitPrice: number;
  estimatedTotal: number;
  preferredBookingDate: string;
  preferredDeliveryDate: string;
  preferredTimeSlot: string;
  fulfillmentType: 'delivery' | 'pickup';
  customerName: string;
  phone: string;
  address: string;
  notes?: string;
  internalAdminNotes?: string;
  status: BookingStatus;
  isFutureStockBooking: boolean;
  expectedAvailableDate?: string | null;
  futureStockAllocated: boolean;
  statusHistory: { status: string; note: string; updatedAt: string }[];
  createdAt: string;
}

export interface FarmSettings {
  farmName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  businessHours: string;
  googleMapsEmbedUrl?: string;
  googleMapsLink?: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  inventoryDeductionPolicy?: 'on_order_placed' | 'on_order_confirmed' | 'on_order_completed';
  lowStockThreshold?: number;
  allowAdvanceBookingForOutOfStock: boolean;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
  razorpayEnabled: boolean;
}

