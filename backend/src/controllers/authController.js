import crypto from 'crypto';
import { User } from '../models/User.js';
import { Address } from '../models/Address.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signAuthToken } from '../middleware/auth.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    phone,
    passwordHash,
    role: 'customer',
  });

  const token = signAuthToken(user);
  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    token,
    user,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact farm support.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAuthToken(user);
  res.json({
    success: true,
    message: 'Logged in successfully',
    token,
    user: user.toJSON(),
  });
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid admin credentials.');
  }
  if (user.role !== 'admin') {
    throw new ApiError(403, 'Access denied. Admin privileges required.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAuthToken(user);
  res.json({
    success: true,
    message: 'Admin login successful',
    token,
    user: user.toJSON(),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({
    success: true,
    user: req.user,
    addresses,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (name) req.user.name = name.trim();
  if (phone) req.user.phone = phone.trim();
  await req.user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    user: req.user,
  });
});

export const requestPasswordReset = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // Do not leak whether email exists; return uniform response
    return res.json({
      success: true,
      message: 'If an account matches that email, a password reset code has been generated.',
    });
  }

  const rawToken = crypto.randomBytes(4).toString('hex').toUpperCase();
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordToken = tokenHash;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  // In production, send via email/SMS provider. Returned only in non-production for local testing.
  res.json({
    success: true,
    message: 'Password reset code generated (valid for 30 minutes).',
    ...(process.env.NODE_ENV !== 'production' ? { devResetCode: rawToken } : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  const tokenHash = crypto.createHash('sha256').update(token.trim().toUpperCase()).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: tokenHash,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+passwordHash +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new ApiError(400, 'Reset code is invalid or has expired.');
  }

  user.passwordHash = await User.hashPassword(newPassword);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Password reset successfully. You can now log in.',
  });
});

