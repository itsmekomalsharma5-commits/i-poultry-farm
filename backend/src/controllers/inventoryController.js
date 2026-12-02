import { Product } from '../models/Product.js';
import { InventoryHistory } from '../models/InventoryHistory.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { adjustStockManually } from '../services/inventoryService.js';

export const getInventoryOverview = asyncHandler(async (_req, res) => {
  const products = await Product.find({ isActive: true }).sort({ categorySlug: 1, name: 1 }).lean();
  const history = await InventoryHistory.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('performedBy', 'name role')
    .lean();

  res.json({ success: true, products, history });
});

export const adjustInventory = asyncHandler(async (req, res) => {
  const { productId, variantId, stockType, adjustmentType, amount, reason, note } = req.body;
  const result = await adjustStockManually({
    productId,
    variantId,
    stockType,
    adjustmentType,
    amount: Number(amount),
    reason: reason || 'manual_adjustment',
    note,
    performedBy: req.user._id,
  });

  res.json({
    success: true,
    message: 'Inventory updated successfully',
    product: result.product,
  });
});

