import { AdvanceBooking } from '../models/AdvanceBooking.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createAdvanceBookingService,
  updateBookingStatusService,
} from '../services/bookingService.js';

export const createAdvanceBooking = asyncHandler(async (req, res) => {
  const booking = await createAdvanceBookingService({
    user: req.user || null,
    payload: req.body,
  });

  res.status(201).json({
    success: true,
    message: 'Advance booking request submitted successfully',
    booking,
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await AdvanceBooking.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, bookings });
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await AdvanceBooking.findById(req.params.id).populate('product', 'name slug images');
  if (!booking) throw new ApiError(404, 'Booking not found');

  if (
    booking.user &&
    req.user &&
    req.user.role !== 'admin' &&
    booking.user.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'Access denied to this booking');
  }

  res.json({ success: true, booking });
});

export const cancelMyBooking = asyncHandler(async (req, res) => {
  const booking = await AdvanceBooking.findById(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found');

  if (!booking.user || booking.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Access denied');
  }

  if (['Completed', 'Cancelled'].includes(booking.status)) {
    throw new ApiError(400, `Cannot cancel a booking that is already ${booking.status}`);
  }

  const updated = await updateBookingStatusService({
    bookingId: booking._id,
    status: 'Cancelled',
    internalAdminNotes: 'Cancelled by customer',
    adminUser: req.user,
  });

  res.json({ success: true, message: 'Booking cancelled', booking: updated });
});

export const getAllBookingsAdmin = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { bookingNumber: regex },
      { customerName: regex },
      { phone: regex },
      { productName: regex },
    ];
  }

  const bookings = await AdvanceBooking.find(filter)
    .populate('product', 'name categorySlug unit')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: bookings.length, bookings });
});

export const updateBookingAdmin = asyncHandler(async (req, res) => {
  const { status, internalAdminNotes, expectedAvailableDate, allocateFutureStock } = req.body;
  const booking = await updateBookingStatusService({
    bookingId: req.params.id,
    status,
    internalAdminNotes,
    expectedAvailableDate,
    allocateFutureStock,
    adminUser: req.user,
  });

  res.json({
    success: true,
    message: 'Booking updated successfully',
    booking,
  });
});

