import { Router } from 'express';
import {
  getAdminSettings,
  getPublicSettings,
  updateAdminSettings,
} from '../controllers/settingsController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/public', getPublicSettings);
router.get('/admin', protect, requireRole('admin'), getAdminSettings);
router.put('/admin', protect, requireRole('admin'), updateAdminSettings);

export default router;

