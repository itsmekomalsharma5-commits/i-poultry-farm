import { Router } from 'express';
import {
  getContactInquiriesAdmin,
  submitContactInquiry,
} from '../controllers/contactController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { contactInquirySchema } from '../utils/validators.js';

const router = Router();

router.post('/', validateBody(contactInquirySchema), submitContactInquiry);
router.get('/admin', protect, requireRole('admin'), getContactInquiriesAdmin);

export default router;

