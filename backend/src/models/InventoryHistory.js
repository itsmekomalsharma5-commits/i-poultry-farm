import mongoose from 'mongoose';

const inventoryHistorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: true,
    },
    qualityVariantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    qualityName: {
      type: String,
      required: true,
    },
    stockType: {
      type: String,
      enum: ['immediate', 'future_booking'],
      default: 'immediate',
    },
    changeAmount: {
      type: Number,
      required: true,
    },
    previousStock: {
      type: Number,
      required: true,
      min: 0,
    },
    newStock: {
      type: Number,
      required: true,
      min: 0,
    },
    reason: {
      type: String,
      enum: [
        'initial_stock',
        'restock',
        'manual_adjustment',
        'order_placed',
        'order_confirmed',
        'order_completed',
        'order_cancelled',
        'booking_allocated',
        'booking_released',
      ],
      required: true,
    },
    referenceModel: {
      type: String,
      enum: ['Order', 'AdvanceBooking', 'Admin', 'Seed'],
      default: 'Admin',
    },
    referenceId: {
      type: String,
      default: '',
    },
    note: {
      type: String,
      default: '',
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export const InventoryHistory = mongoose.model('InventoryHistory', inventoryHistorySchema);

