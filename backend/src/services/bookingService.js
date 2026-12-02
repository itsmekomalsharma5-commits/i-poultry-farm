import { AdvanceBooking, BOOKING_STATUSES } from '../models/AdvanceBooking.js';
import { Product } from '../models/Product.js';
import { InventoryHistory } from '../models/InventoryHistory.js';
import { ApiError } from '../utils/apiError.js';
import { generateBookingNumber } from '../utils/generateCode.js';
import { getOrCreateSettings } from './orderService.js';

export const createAdvanceBookingService = async ({ user, payload }) => {
  const {
    productId,
    qualityVariantId,
    quantity,
    preferredBookingDate,
    preferredDeliveryDate,
    preferredTimeSlot,
    fulfillmentType,
    customerName,
    phone,
    address,
    notes,
  } = payload;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new ApiError(404, 'Selected product not found.');
  }

  const variant = product.qualityVariants.id(qualityVariantId);
  if (!variant) {
    throw new ApiError(404, 'Selected quality option not found.');
  }

  const settings = await getOrCreateSettings();
  const isOutOfStock = !variant.isAvailable || variant.stock <= 0;

  if (isOutOfStock && (!variant.allowAdvanceBooking || !settings.allowAdvanceBookingForOutOfStock)) {
    throw new ApiError(400, 'Advance booking is currently disabled for this out-of-stock item.');
  }

  const unitPrice = variant.price;
  const estimatedTotal = Math.round(unitPrice * quantity * 100) / 100;

  const booking = await AdvanceBooking.create({
    bookingNumber: generateBookingNumber(),
    user: user ? user._id : null,
    product: product._id,
    qualityVariantId: variant._id,
    productName: product.name,
    qualityName: variant.qualityName,
    categorySlug: product.categorySlug,
    unit: product.unit,
    quantity,
    estimatedUnitPrice: unitPrice,
    estimatedTotal,
    preferredBookingDate: new Date(preferredBookingDate),
    preferredDeliveryDate: new Date(preferredDeliveryDate),
    preferredTimeSlot: preferredTimeSlot || 'Morning (7:00 AM - 11:00 AM)',
    fulfillmentType: fulfillmentType || 'pickup',
    customerName,
    phone,
    address,
    notes: notes || '',
    status: 'Booking Requested',
    isFutureStockBooking: isOutOfStock || variant.stock < quantity,
    expectedAvailableDate: variant.expectedRestockDate || null,
    statusHistory: [
      {
        status: 'Booking Requested',
        note: 'Advance booking submitted',
        updatedBy: user ? user._id : null,
      },
    ],
  });

  return booking;
};

export const updateBookingStatusService = async ({
  bookingId,
  status,
  internalAdminNotes,
  expectedAvailableDate,
  allocateFutureStock,
  adminUser,
}) => {
  const booking = await AdvanceBooking.findById(bookingId);
  if (!booking) throw new ApiError(404, 'Advance booking not found');

  if (status && !BOOKING_STATUSES.includes(status)) {
    throw new ApiError(400, 'Invalid booking status');
  }

  const product = await Product.findById(booking.product);
  const variant = product ? product.qualityVariants.id(booking.qualityVariantId) : null;

  if (status && status !== booking.status) {
    // Track reserved future stock separately from immediate stock
    if (
      (status === 'Confirmed' || allocateFutureStock) &&
      !booking.futureStockAllocated &&
      variant
    ) {
      const prevFuture = variant.reservedFutureStock || 0;
      const nextFuture = prevFuture + booking.quantity;
      variant.reservedFutureStock = nextFuture;
      await product.save();

      await InventoryHistory.create({
        product: product._id,
        productName: product.name,
        qualityVariantId: variant._id,
        qualityName: variant.qualityName,
        stockType: 'future_booking',
        changeAmount: booking.quantity,
        previousStock: prevFuture,
        newStock: nextFuture,
        reason: 'booking_allocated',
        referenceModel: 'AdvanceBooking',
        referenceId: booking.bookingNumber,
        note: `Future stock reserved for booking ${booking.bookingNumber}`,
        performedBy: adminUser._id,
      });

      booking.futureStockAllocated = true;
    }

    if (status === 'Cancelled' && booking.futureStockAllocated && variant) {
      const prevFuture = variant.reservedFutureStock || 0;
      const nextFuture = Math.max(0, prevFuture - booking.quantity);
      variant.reservedFutureStock = nextFuture;
      await product.save();

      await InventoryHistory.create({
        product: product._id,
        productName: product.name,
        qualityVariantId: variant._id,
        qualityName: variant.qualityName,
        stockType: 'future_booking',
        changeAmount: nextFuture - prevFuture,
        previousStock: prevFuture,
        newStock: nextFuture,
        reason: 'booking_released',
        referenceModel: 'AdvanceBooking',
        referenceId: booking.bookingNumber,
        note: `Future stock released on booking cancellation ${booking.bookingNumber}`,
        performedBy: adminUser._id,
      });

      booking.futureStockAllocated = false;
    }

    booking.status = status;
    booking.statusHistory.push({
      status,
      note: internalAdminNotes || `Booking status updated to ${status}`,
      updatedBy: adminUser._id,
    });
  }

  if (internalAdminNotes !== undefined) {
    booking.internalAdminNotes = internalAdminNotes;
  }
  if (expectedAvailableDate !== undefined) {
    booking.expectedAvailableDate = expectedAvailableDate ? new Date(expectedAvailableDate) : null;
  }

  await booking.save();
  return booking;
};

