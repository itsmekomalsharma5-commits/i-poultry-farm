import { ContactInquiry } from '../models/ContactInquiry.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const submitContactInquiry = asyncHandler(async (req, res) => {
  const inquiry = await ContactInquiry.create(req.body);
  res.status(201).json({
    success: true,
    message: 'Thank you for contacting our farm! Our team will reach out shortly.',
    inquiry,
  });
});

export const getContactInquiriesAdmin = asyncHandler(async (_req, res) => {
  const inquiries = await ContactInquiry.find().sort({ createdAt: -1 });
  res.json({ success: true, inquiries });
});

