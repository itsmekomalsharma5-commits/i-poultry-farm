import { Router } from 'express';
import {
  createOrder,
  getAllOrdersAdmin,
  getMyOrders,
  getOrderById,
  updateOrderAdmin,
} from '../controllers/orderController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { orderAndBookingLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';
import { createOrderSchema } from '../utils/validators.js';

const router = Router();

router.post('/', protect, orderAndBookingLimiter, validateBody(createOrderSchema), createOrder);
router.get('/my', protect, getMyOrders);
router.get('/admin/all', protect, requireRole('admin'), getAllOrdersAdmin);
router.put('/admin/:id', protect, requireRole('admin'), updateOrderAdmin);
router.get('/:id', protect, getOrderById);

export default router;

