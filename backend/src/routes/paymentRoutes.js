import { Router } from 'express';
import {
  createRazorpayOrder,
  getPaymentConfig,
  verifyRazorpayPayment,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/config', getPaymentConfig);
router.post('/razorpay/create-order', protect, createRazorpayOrder);
router.post('/razorpay/verify', protect, verifyRazorpayPayment);

export default router;

