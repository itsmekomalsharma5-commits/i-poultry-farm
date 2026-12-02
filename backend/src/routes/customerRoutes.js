import { Router } from 'express';
import {
  addAddress,
  deleteAddress,
  getAllCustomersAdmin,
  getCustomerDetailsAdmin,
  getMyAddresses,
  updateAddress,
  updateCustomerStatusAdmin,
} from '../controllers/customerController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { addressSchema } from '../utils/validators.js';

const router = Router();

router.get('/addresses', protect, getMyAddresses);
router.post('/addresses', protect, validateBody(addressSchema), addAddress);
router.put('/addresses/:id', protect, validateBody(addressSchema), updateAddress);
router.delete('/addresses/:id', protect, deleteAddress);

router.get('/admin/all', protect, requireRole('admin'), getAllCustomersAdmin);
router.get('/admin/:id', protect, requireRole('admin'), getCustomerDetailsAdmin);
router.put('/admin/:id', protect, requireRole('admin'), updateCustomerStatusAdmin);

export default router;

