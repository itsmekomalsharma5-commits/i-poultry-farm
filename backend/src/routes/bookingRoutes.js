import { Router } from 'express';
import {
  cancelMyBooking,
  createAdvanceBooking,
  getAllBookingsAdmin,
  getBookingById,
  getMyBookings,
  updateBookingAdmin,
} from '../controllers/bookingController.js';
import { optionalAuth, protect, requireRole } from '../middleware/auth.js';
import { orderAndBookingLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';
import { createBookingSchema } from '../utils/validators.js';

const router = Router();

router.post('/', optionalAuth, orderAndBookingLimiter, validateBody(createBookingSchema), createAdvanceBooking);
router.get('/my', protect, getMyBookings);
router.put('/my/:id/cancel', protect, cancelMyBooking);
router.get('/admin/all', protect, requireRole('admin'), getAllBookingsAdmin);
router.put('/admin/:id', protect, requireRole('admin'), updateBookingAdmin);
router.get('/:id', optionalAuth, getBookingById);

export default router;

