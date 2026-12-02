import { AdminSettings } from '../models/AdminSettings.js';
import { Order } from '../models/Order.js';
import { OrderItem } from '../models/OrderItem.js';
import { Payment } from '../models/Payment.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/apiError.js';
import { generateOrderNumber } from '../utils/generateCode.js';
import { isRazorpayConfigured } from '../config/env.js';
import {
  deductImmediateStock,
  getEffectiveStockUnits,
  restoreImmediateStock,
} from './inventoryService.js';

export const getOrCreateSettings = async () => {
  let settings = await AdminSettings.findOne({ singletonKey: 'farm_settings' });
  if (!settings) {
    settings = await AdminSettings.create({ singletonKey: 'farm_settings' });
  }
  return settings;
};

export const createOrderService = async ({ user, payload }) => {
  const {
    items,
    fulfillmentType,
    deliveryAddress,
    preferredDate,
    preferredTimeSlot,
    paymentMethod,
    idempotencyKey,
    notes,
  } = payload;

  if (idempotencyKey) {
    const existing = await Order.findOne({ user: user._id, idempotencyKey }).populate('items');
    if (existing) {
      return { order: existing, deduplicated: true };
    }
  }

  if (paymentMethod === 'razorpay' && !isRazorpayConfigured()) {
    throw new ApiError(
      400,
      'Online payment (Razorpay) is currently not configured on this server. Please select Cash on Delivery or Cash at Farm.'
    );
  }

  if (fulfillmentType === 'delivery') {
    if (
      !deliveryAddress ||
      !deliveryAddress.fullName ||
      !deliveryAddress.phone ||
      !deliveryAddress.line1 ||
      !deliveryAddress.city ||
      !deliveryAddress.state ||
      !deliveryAddress.postalCode
    ) {
      throw new ApiError(400, 'Complete delivery address is required for home delivery.');
    }
  }

  const settings = await getOrCreateSettings();
  const preparedItems = [];
  let subtotal = 0;

  for (const reqItem of items) {
    const product = await Product.findById(reqItem.productId);
    if (!product || !product.isActive) {
      throw new ApiError(404, 'One of the selected products is no longer available.');
    }
    const variant = product.qualityVariants.id(reqItem.qualityVariantId);
    if (!variant) {
      throw new ApiError(404, `Selected quality option not found for ${product.name}.`);
    }

    const purchaseMode = reqItem.purchaseMode === 'tray' ? 'tray' : 'unit';
    let unitPrice = variant.price;
    let displayUnit = product.unit;

    if (purchaseMode === 'tray') {
      if (variant.trayPrice != null && variant.trayPrice >= 0) {
        unitPrice = variant.trayPrice;
        displayUnit = 'per tray';
      } else if (product.categorySlug === 'eggs' && product.trayQuantity) {
        unitPrice = variant.price * product.trayQuantity;
        displayUnit = 'per tray';
      }
    }

    const stockUnitsNeeded = getEffectiveStockUnits(product, {
      quantity: reqItem.quantity,
      purchaseMode,
    });

    if (!variant.isAvailable || variant.stock < stockUnitsNeeded) {
      throw new ApiError(
        400,
        `${product.name} (${variant.qualityName}) has only ${variant.stock} units available in stock.`
      );
    }

    const lineTotal = Math.round(unitPrice * reqItem.quantity * 100) / 100;
    subtotal += lineTotal;

    preparedItems.push({
      product,
      variant,
      purchaseMode,
      quantity: reqItem.quantity,
      stockUnitsNeeded,
      unitPrice,
      lineTotal,
      displayUnit,
    });
  }

  const deliveryFee =
    fulfillmentType === 'pickup' || subtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.deliveryFee;
  const totalAmount = Math.round((subtotal + deliveryFee) * 100) / 100;

  const orderNumber = generateOrderNumber();
  const deductNow = settings.inventoryDeductionPolicy === 'on_order_placed';
  const deductedList = [];

  if (deductNow) {
    try {
      for (const item of preparedItems) {
        await deductImmediateStock({
          productId: item.product._id,
          variantId: item.variant._id,
          unitsToDeduct: item.stockUnitsNeeded,
          reason: 'order_placed',
          referenceModel: 'Order',
          referenceId: orderNumber,
          note: `Order ${orderNumber} placed`,
          performedBy: user._id,
        });
        deductedList.push(item);
      }
    } catch (err) {
      // Roll back already deducted items in this loop
      for (const rollbackItem of deductedList) {
        await restoreImmediateStock({
          productId: rollbackItem.product._id,
          variantId: rollbackItem.variant._id,
          unitsToAdd: rollbackItem.stockUnitsNeeded,
          reason: 'order_cancelled',
          referenceModel: 'Order',
          referenceId: orderNumber,
          note: 'Rollback due to partial stock failure',
          performedBy: user._id,
        });
      }
      throw err;
    }
  }

  const order = await Order.create({
    orderNumber,
    user: user._id,
    customerSnapshot: {
      name: user.name,
      email: user.email,
      phone: user.phone,
    },
    fulfillmentType,
    deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress : undefined,
    preferredDate: preferredDate || null,
    preferredTimeSlot: preferredTimeSlot || '',
    subtotal,
    deliveryFee,
    totalAmount,
    paymentMethod,
    paymentStatus: 'pending',
    orderStatus: 'pending',
    inventoryDeducted: deductNow,
    idempotencyKey: idempotencyKey || undefined,
    notes: notes || '',
    statusHistory: [
      {
        status: 'pending',
        note: 'Order placed by customer',
        updatedBy: user._id,
      },
    ],
  });

  const orderItems = await OrderItem.insertMany(
    preparedItems.map((item) => ({
      order: order._id,
      product: item.product._id,
      qualityVariantId: item.variant._id,
      productName: item.product.name,
      qualityName: item.variant.qualityName,
      categorySlug: item.product.categorySlug,
      unit: item.displayUnit,
      purchaseMode: item.purchaseMode,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      image: item.product.images?.[0]?.url || '',
    }))
  );

  order.items = orderItems.map((oi) => oi._id);
  await order.save();

  await Payment.create({
    order: order._id,
    user: user._id,
    method: paymentMethod,
    amount: totalAmount,
    status: 'pending',
  });

  const populatedOrder = await Order.findById(order._id).populate('items');
  return { order: populatedOrder, deduplicated: false };
};

export const updateOrderStatusService = async ({ orderId, nextStatus, paymentStatus, note, adminUser }) => {
  const order = await Order.findById(orderId).populate('items');
  if (!order) throw new ApiError(404, 'Order not found');

  const settings = await getOrCreateSettings();

  if (nextStatus && nextStatus !== order.orderStatus) {
    const shouldDeductOnConfirm =
      settings.inventoryDeductionPolicy === 'on_order_confirmed' &&
      nextStatus === 'confirmed' &&
      !order.inventoryDeducted;

    const shouldDeductOnComplete =
      settings.inventoryDeductionPolicy === 'on_order_completed' &&
      nextStatus === 'completed' &&
      !order.inventoryDeducted;

    if (shouldDeductOnConfirm || shouldDeductOnComplete) {
      const deducted = [];
      try {
        for (const item of order.items) {
          const product = await Product.findById(item.product);
          if (!product) continue;
          const units = getEffectiveStockUnits(product, item);
          await deductImmediateStock({
            productId: item.product,
            variantId: item.qualityVariantId,
            unitsToDeduct: units,
            reason: nextStatus === 'confirmed' ? 'order_confirmed' : 'order_completed',
            referenceModel: 'Order',
            referenceId: order.orderNumber,
            note: `Stock deducted on order ${nextStatus}`,
            performedBy: adminUser._id,
          });
          deducted.push({ productId: item.product, variantId: item.qualityVariantId, units });
        }
        order.inventoryDeducted = true;
      } catch (err) {
        for (const rb of deducted) {
          await restoreImmediateStock({
            productId: rb.productId,
            variantId: rb.variantId,
            unitsToAdd: rb.units,
            reason: 'order_cancelled',
            referenceModel: 'Order',
            referenceId: order.orderNumber,
            note: 'Rollback during order status update',
            performedBy: adminUser._id,
          });
        }
        throw err;
      }
    }

    if (nextStatus === 'cancelled' && order.inventoryDeducted) {
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (!product) continue;
        const units = getEffectiveStockUnits(product, item);
        await restoreImmediateStock({
          productId: item.product,
          variantId: item.qualityVariantId,
          unitsToAdd: units,
          reason: 'order_cancelled',
          referenceModel: 'Order',
          referenceId: order.orderNumber,
          note: note || 'Order cancelled - stock restored',
          performedBy: adminUser._id,
        });
      }
      order.inventoryDeducted = false;
    }

    order.orderStatus = nextStatus;
    order.statusHistory.push({
      status: nextStatus,
      note: note || `Order status updated to ${nextStatus}`,
      updatedBy: adminUser._id,
    });
  }

  if (paymentStatus && paymentStatus !== order.paymentStatus) {
    order.paymentStatus = paymentStatus;
    await Payment.findOneAndUpdate(
      { order: order._id },
      { status: paymentStatus },
      { new: true }
    );
  }

  await order.save();
  return Order.findById(order._id).populate('items');
};

