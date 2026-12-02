import { Router } from 'express';
import {
  adminLogin,
  getMe,
  login,
  register,
  requestPasswordReset,
  resetPassword,
  updateProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../utils/validators.js';

const router = Router();

router.post('/register', authLimiter, validateBody(registerSchema), register);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/admin/login', authLimiter, validateBody(loginSchema), adminLogin);
router.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), requestPasswordReset);
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), resetPassword);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

export default router;

