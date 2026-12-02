import mongoose from 'mongoose';

const adminSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'farm_settings',
      unique: true,
    },
    farmName: {
      type: String,
      default: 'GreenFeather Poultry Farm',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Healthy Poultry. Fresh Products. Trusted Quality.',
      trim: true,
    },
    phone: {
      type: String,
      default: '+91 98765 43210',
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: '919876543210',
      trim: true,
    },
    email: {
      type: String,
      default: 'contact@greenfeatherfarm.com',
      trim: true,
    },
    address: {
      type: String,
      default: 'Plot 42, Sunrise Agri Valley Road, Greenbelt District, State 411045',
      trim: true,
    },
    businessHours: {
      type: String,
      default: 'Mon - Sun: 6:30 AM - 7:30 PM',
      trim: true,
    },
    googleMapsEmbedUrl: {
      type: String,
      default: '',
      trim: true,
    },
    googleMapsLink: {
      type: String,
      default: 'https://maps.google.com/?q=Poultry+Farm',
      trim: true,
    },
    deliveryFee: {
      type: Number,
      default: 60,
      min: 0,
    },
    freeDeliveryThreshold: {
      type: Number,
      default: 1500,
      min: 0,
    },
    inventoryDeductionPolicy: {
      type: String,
      enum: ['on_order_placed', 'on_order_confirmed', 'on_order_completed'],
      default: 'on_order_placed',
    },
    lowStockThreshold: {
      type: Number,
      default: 15,
      min: 1,
    },
    allowAdvanceBookingForOutOfStock: {
      type: Boolean,
      default: true,
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export const AdminSettings = mongoose.model('AdminSettings', adminSettingsSchema);

