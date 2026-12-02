import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getProductByIdOrSlug,
  getProducts,
  updateProduct,
  uploadProductImage,
} from '../controllers/productController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';

const router = Router();

router.get('/', getProducts);
router.get('/:idOrSlug', getProductByIdOrSlug);

router.post(
  '/upload-image',
  protect,
  requireRole('admin'),
  uploadMiddleware.single('image'),
  uploadProductImage
);
router.post('/', protect, requireRole('admin'), createProduct);
router.put('/:id', protect, requireRole('admin'), updateProduct);
router.delete('/:id', protect, requireRole('admin'), deleteProduct);

export default router;

