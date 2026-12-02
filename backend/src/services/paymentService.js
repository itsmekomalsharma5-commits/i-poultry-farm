import crypto from 'crypto';
import { env, isRazorpayConfigured } from '../config/env.js';
import { getRazorpayClient, isRazorpayTestKey } from '../config/razorpay.js';
import { Order } from '../models/Order.js';
import { Payment } from '../models/Payment.js';
import { ApiError } from '../utils/apiError.js';

export const getPaymentConfigService = () => {
  const configured = isRazorpayConfigured();
  return {
    razorpayEnabled: configured,
    mode: configured ? (isRazorpayTestKey() ? 'test' : 'live') : 'unavailable',
    keyId: configured ? env.razorpay.keyId : null,
    message: configured
      ? isRazorpayTestKey()
        ? 'Razorpay Test Mode enabled'
        : 'Razorpay Live Payment enabled'
      : 'Online payment gateway (Razorpay) is not configured. Use Cash on Delivery or Cash at Farm.',
  };
};

export const createRazorpayOrderService = async ({ orderId, user }) => {
  const client = getRazorpayClient();
  if (!client) {
    throw new ApiError(400, 'Razorpay payment gateway is not configured on this server.');
  }

  const order = await Order.findOne({ _id: orderId, user: user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.paymentStatus === 'paid') {
    throw new ApiError(400, 'Order is already paid');
  }

  const razorpayOrder = await client.orders.create({
    amount: Math.round(order.totalAmount * 100),
    currency: 'INR',
    receipt: order.orderNumber,
    notes: {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
    },
  });

  await Payment.findOneAndUpdate(
    { order: order._id },
    {
      method: 'razorpay',
      status: 'created',
      razorpayOrderId: razorpayOrder.id,
      isTestMode: isRazorpayTestKey(),
    },
    { upsert: true, new: true }
  );

  return {
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    keyId: env.razorpay.keyId,
    isTestMode: isRazorpayTestKey(),
  };
};

export const verifyRazorpaySignatureService = async ({
  orderId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  user,
}) => {
  if (!isRazorpayConfigured()) {
    throw new ApiError(400, 'Razorpay is not configured.');
  }

  const order = await Order.findOne({ _id: orderId, user: user._id });
  if (!order) throw new ApiError(404, 'Order not found');

  const expectedSignature = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const sigBuf = Buffer.from(String(razorpaySignature || ''));
  const expBuf = Buffer.from(expectedSignature);

  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    await Payment.findOneAndUpdate(
      { order: order._id },
      { status: 'failed', razorpaySignatureVerified: false }
    );
    throw new ApiError(400, 'Payment signature verification failed.');
  }

  order.paymentStatus = 'paid';
  if (order.orderStatus === 'pending') {
    order.orderStatus = 'confirmed';
    order.statusHistory.push({
      status: 'confirmed',
      note: 'Payment verified via Razorpay',
      updatedBy: user._id,
    });
  }
  await order.save();

  const payment = await Payment.findOneAndUpdate(
    { order: order._id },
    {
      status: 'paid',
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignatureVerified: true,
    },
    { new: true }
  );

  return { order, payment };
};

