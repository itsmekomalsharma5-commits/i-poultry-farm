import { Router } from 'express';
import { getAdminDashboard, getAdminReports } from '../controllers/reportController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/dashboard', protect, requireRole('admin'), getAdminDashboard);
router.get('/', protect, requireRole('admin'), getAdminReports);

export default router;

