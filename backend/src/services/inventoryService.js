import { Product } from '../models/Product.js';
import { InventoryHistory } from '../models/InventoryHistory.js';
import { ApiError } from '../utils/apiError.js';

export const getEffectiveStockUnits = (product, item) => {
  if (product.categorySlug === 'eggs' && product.unit === 'per egg' && item.purchaseMode === 'tray') {
    const perTray = product.trayQuantity || 30;
    return item.quantity * perTray;
  }
  return item.quantity;
};

export const deductImmediateStock = async ({
  productId,
  variantId,
  unitsToDeduct,
  reason,
  referenceModel,
  referenceId,
  note = '',
  performedBy = null,
}) => {
  const updated = await Product.findOneAndUpdate(
    {
      _id: productId,
      qualityVariants: {
        $elemMatch: {
          _id: variantId,
          stock: { $gte: unitsToDeduct },
        },
      },
    },
    {
      $inc: { 'qualityVariants.$.stock': -unitsToDeduct },
    },
    { new: false }
  );

  if (!updated) {
    throw new ApiError(400, 'Insufficient stock available for one or more selected items.');
  }

  const prevVariant = updated.qualityVariants.id(variantId);
  const previousStock = prevVariant.stock;
  const newStock = previousStock - unitsToDeduct;

  await InventoryHistory.create({
    product: updated._id,
    productName: updated.name,
    qualityVariantId: variantId,
    qualityName: prevVariant.qualityName,
    stockType: 'immediate',
    changeAmount: -unitsToDeduct,
    previousStock,
    newStock,
    reason,
    referenceModel,
    referenceId: String(referenceId || ''),
    note,
    performedBy,
  });

  return { previousStock, newStock };
};

export const restoreImmediateStock = async ({
  productId,
  variantId,
  unitsToAdd,
  reason,
  referenceModel,
  referenceId,
  note = '',
  performedBy = null,
}) => {
  const updated = await Product.findOneAndUpdate(
    {
      _id: productId,
      'qualityVariants._id': variantId,
    },
    {
      $inc: { 'qualityVariants.$.stock': unitsToAdd },
    },
    { new: false }
  );

  if (!updated) return null;

  const prevVariant = updated.qualityVariants.id(variantId);
  const previousStock = prevVariant.stock;
  const newStock = previousStock + unitsToAdd;

  await InventoryHistory.create({
    product: updated._id,
    productName: updated.name,
    qualityVariantId: variantId,
    qualityName: prevVariant.qualityName,
    stockType: 'immediate',
    changeAmount: unitsToAdd,
    previousStock,
    newStock,
    reason,
    referenceModel,
    referenceId: String(referenceId || ''),
    note,
    performedBy,
  });

  return { previousStock, newStock };
};

export const adjustStockManually = async ({
  productId,
  variantId,
  stockType = 'immediate',
  adjustmentType = 'set', // 'set' | 'add' | 'subtract'
  amount,
  reason = 'manual_adjustment',
  note = '',
  performedBy,
}) => {
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');

  const variant = product.qualityVariants.id(variantId);
  if (!variant) throw new ApiError(404, 'Quality variant not found');

  const field = stockType === 'future_booking' ? 'reservedFutureStock' : 'stock';
  const previousStock = variant[field] || 0;
  let newStock = previousStock;

  if (adjustmentType === 'set') {
    newStock = amount;
  } else if (adjustmentType === 'add') {
    newStock = previousStock + amount;
  } else if (adjustmentType === 'subtract') {
    newStock = previousStock - amount;
  }

  if (newStock < 0) {
    throw new ApiError(400, 'Stock quantity cannot be negative');
  }

  variant[field] = newStock;
  if (stockType === 'immediate') {
    variant.isAvailable = newStock > 0;
  }
  await product.save();

  await InventoryHistory.create({
    product: product._id,
    productName: product.name,
    qualityVariantId: variant._id,
    qualityName: variant.qualityName,
    stockType,
    changeAmount: newStock - previousStock,
    previousStock,
    newStock,
    reason,
    referenceModel: 'Admin',
    referenceId: String(performedBy || ''),
    note,
    performedBy,
  });

  return { product, variant };
};

