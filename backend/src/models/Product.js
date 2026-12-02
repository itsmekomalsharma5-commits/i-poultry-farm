import mongoose from 'mongoose';

const qualityVariantSchema = new mongoose.Schema(
  {
    qualityName: {
      type: String,
      required: [true, 'Quality name is required'],
      trim: true,
    },
    qualityBadge: {
      type: String,
      trim: true,
      default: 'Standard',
    },
    sku: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    trayPrice: {
      type: Number,
      min: 0,
      default: null,
    },
    weight: {
      type: String,
      trim: true,
      default: '',
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    reservedFutureStock: {
      type: Number,
      min: [0, 'Future booking stock cannot be negative'],
      default: 0,
    },
    lowStockThreshold: {
      type: Number,
      min: 0,
      default: 15,
    },
    allowAdvanceBooking: {
      type: Boolean,
      default: true,
    },
    expectedRestockDate: {
      type: Date,
      default: null,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: true }
);

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    alt: { type: String, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    categorySlug: {
      type: String,
      required: true,
      enum: ['chicks', 'chicken', 'eggs', 'poultry-feed'],
      index: true,
    },
    breedOrType: {
      type: String,
      trim: true,
      default: '',
    },
    unit: {
      type: String,
      required: true,
      enum: ['per chick', 'per bird', 'per kg', 'per egg', 'per tray', 'per bag'],
      default: 'per bird',
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 260,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    images: {
      type: [productImageSchema],
      default: [],
    },
    // Category-specific attributes
    age: { type: String, trim: true, default: '' }, // Chicks
    vaccinationInfo: { type: String, trim: true, default: '' }, // Chicks
    trayQuantity: { type: Number, min: 1, default: null }, // Eggs (e.g., 30 eggs per tray)
    feedType: { type: String, trim: true, default: '' }, // Feed (Mash, Crumble, Pellet)
    feedStage: {
      type: String,
      enum: ['', 'Pre-Starter', 'Starter', 'Grower', 'Finisher', 'Layer', 'Breeder'],
      default: '',
    },
    brand: { type: String, trim: true, default: '' }, // Feed
    packSize: { type: String, trim: true, default: '' }, // Feed e.g. 50 kg bag

    qualityVariants: {
      type: [qualityVariantSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one quality variant is required',
      },
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', breedOrType: 'text', description: 'text', brand: 'text' });

export const Product = mongoose.model('Product', productSchema);

