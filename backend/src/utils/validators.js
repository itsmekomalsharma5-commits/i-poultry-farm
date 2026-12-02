import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(7, 'Valid phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(6, 'Reset token is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export const addressSchema = z.object({
  label: z.string().trim().optional().default('Home'),
  fullName: z.string().trim().min(2, 'Recipient name is required'),
  phone: z.string().trim().min(7, 'Phone number is required'),
  line1: z.string().trim().min(4, 'Street address is required'),
  line2: z.string().trim().optional().default(''),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  postalCode: z.string().trim().min(4, 'Postal code is required'),
  landmark: z.string().trim().optional().default(''),
  isDefault: z.boolean().optional().default(false),
});

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        qualityVariantId: z.string().min(1),
        quantity: z.number().int().min(1),
        purchaseMode: z.enum(['unit', 'tray']).optional().default('unit'),
      })
    )
    .min(1, 'Order must contain at least one item'),
  fulfillmentType: z.enum(['delivery', 'pickup']),
  deliveryAddress: z
    .object({
      fullName: z.string().trim().optional(),
      phone: z.string().trim().optional(),
      line1: z.string().trim().optional(),
      line2: z.string().trim().optional(),
      city: z.string().trim().optional(),
      state: z.string().trim().optional(),
      postalCode: z.string().trim().optional(),
      landmark: z.string().trim().optional(),
    })
    .optional(),
  preferredDate: z.string().optional().nullable(),
  preferredTimeSlot: z.string().optional().default(''),
  paymentMethod: z.enum(['cod', 'cash_at_farm', 'razorpay']),
  idempotencyKey: z.string().optional(),
  notes: z.string().optional().default(''),
});

export const createBookingSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  qualityVariantId: z.string().min(1, 'Quality option is required'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
  preferredBookingDate: z.string().min(1, 'Preferred booking date is required'),
  preferredDeliveryDate: z.string().min(1, 'Preferred delivery or pickup date is required'),
  preferredTimeSlot: z.string().optional().default('Morning (7:00 AM - 11:00 AM)'),
  fulfillmentType: z.enum(['delivery', 'pickup']).optional().default('pickup'),
  customerName: z.string().trim().min(2, 'Name is required'),
  phone: z.string().trim().min(7, 'Phone number is required'),
  address: z.string().trim().min(4, 'Address is required'),
  notes: z.string().optional().default(''),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  phone: z.string().trim().min(7, 'Phone number is required'),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  subject: z.string().trim().optional().default('General Farm Enquiry'),
  message: z.string().trim().min(5, 'Please enter your message'),
});

