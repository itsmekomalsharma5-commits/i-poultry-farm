import mongoose from 'mongoose';

export const BOOKING_STATUSES = [
  'Booking Requested',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Completed',
  'Cancelled',
];

const bookingHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: false }
);

const advanceBookingSchema = new mongoose.Schema(
  {
    bookingNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    qualityVariantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    qualityName: {
      type: String,
      required: true,
    },
    categorySlug: {
      type: String,
      required: true,
    },
    unit: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    estimatedUnitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    estimatedTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    preferredBookingDate: {
      type: Date,
      required: [true, 'Preferred booking date is required'],
    },
    preferredDeliveryDate: {
      type: Date,
      required: [true, 'Preferred delivery or pickup date is required'],
    },
    preferredTimeSlot: {
      type: String,
      trim: true,
      default: 'Morning (7:00 AM - 11:00 AM)',
    },
    fulfillmentType: {
      type: String,
      enum: ['delivery', 'pickup'],
      default: 'pickup',
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    internalAdminNotes: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Booking Requested',
      index: true,
    },
    isFutureStockBooking: {
      type: Boolean,
      default: false,
    },
    expectedAvailableDate: {
      type: Date,
      default: null,
    },
    futureStockAllocated: {
      type: Boolean,
      default: false,
    },
    statusHistory: {
      type: [bookingHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

export const AdvanceBooking = mongoose.model('AdvanceBooking', advanceBookingSchema);

