import { asyncHandler } from '../utils/asyncHandler.js';
import { getOrCreateSettings } from '../services/orderService.js';
import { isRazorpayConfigured } from '../config/env.js';

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettings();
  res.json({
    success: true,
    settings: {
      farmName: settings.farmName,
      tagline: settings.tagline,
      phone: settings.phone,
      whatsappNumber: settings.whatsappNumber,
      email: settings.email,
      address: settings.address,
      businessHours: settings.businessHours,
      googleMapsEmbedUrl: settings.googleMapsEmbedUrl,
      googleMapsLink: settings.googleMapsLink,
      deliveryFee: settings.deliveryFee,
      freeDeliveryThreshold: settings.freeDeliveryThreshold,
      allowAdvanceBookingForOutOfStock: settings.allowAdvanceBookingForOutOfStock,
      socialLinks: settings.socialLinks,
      razorpayEnabled: isRazorpayConfigured(),
    },
  });
});

export const getAdminSettings = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettings();
  res.json({
    success: true,
    settings: {
      ...settings.toObject(),
      razorpayEnabled: isRazorpayConfigured(),
    },
  });
});

export const updateAdminSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  const allowedFields = [
    'farmName',
    'tagline',
    'phone',
    'whatsappNumber',
    'email',
    'address',
    'businessHours',
    'googleMapsEmbedUrl',
    'googleMapsLink',
    'deliveryFee',
    'freeDeliveryThreshold',
    'inventoryDeductionPolicy',
    'lowStockThreshold',
    'allowAdvanceBookingForOutOfStock',
    'socialLinks',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      settings[field] = req.body[field];
    }
  }
  settings.updatedBy = req.user._id;
  await settings.save();

  res.json({
    success: true,
    message: 'Farm settings saved successfully',
    settings,
  });
});

