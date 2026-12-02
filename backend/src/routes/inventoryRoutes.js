import { Router } from 'express';
import { adjustInventory, getInventoryOverview } from '../controllers/inventoryController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, requireRole('admin'), getInventoryOverview);
router.post('/adjust', protect, requireRole('admin'), adjustInventory);

export default router;

