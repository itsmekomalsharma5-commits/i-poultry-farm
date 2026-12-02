import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createRazorpayOrderService,
  getPaymentConfigService,
  verifyRazorpaySignatureService,
} from '../services/paymentService.js';

export const getPaymentConfig = asyncHandler(async (_req, res) => {
  res.json({ success: true, config: getPaymentConfigService() });
});

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const data = await createRazorpayOrderService({
    orderId: req.body.orderId,
    user: req.user,
  });
  res.json({ success: true, ...data });
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const result = await verifyRazorpaySignatureService({
    orderId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    user: req.user,
  });
  res.json({
    success: true,
    message: 'Payment verified and order confirmed',
    order: result.order,
    payment: result.payment,
  });
});

