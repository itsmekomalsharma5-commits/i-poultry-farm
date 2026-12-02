import { Order } from '../models/Order.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createOrderService, updateOrderStatusService } from '../services/orderService.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { order, deduplicated } = await createOrderService({
    user: req.user,
    payload: req.body,
  });

  res.status(deduplicated ? 200 : 201).json({
    success: true,
    deduplicated,
    message: deduplicated ? 'Existing order retrieved' : 'Order placed successfully',
    order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('items')
    .sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('items');
  if (!order) throw new ApiError(404, 'Order not found');

  if (req.user.role !== 'admin' && order.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Access denied to this order');
  }

  res.json({ success: true, order });
});

export const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const { status, search, dateFrom, dateTo } = req.query;
  const filter = {};

  if (status && status !== 'all') {
    filter.orderStatus = status;
  }
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'customerSnapshot.name': regex },
      { 'customerSnapshot.email': regex },
      { 'customerSnapshot.phone': regex },
    ];
  }
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const orders = await Order.find(filter).populate('items').sort({ createdAt: -1 });
  res.json({ success: true, count: orders.length, orders });
});

export const updateOrderAdmin = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, note } = req.body;
  const order = await updateOrderStatusService({
    orderId: req.params.id,
    nextStatus: orderStatus,
    paymentStatus,
    note,
    adminUser: req.user,
  });

  res.json({
    success: true,
    message: 'Order updated successfully',
    order,
  });
});

