import { Address } from '../models/Address.js';
import { User } from '../models/User.js';
import { Order } from '../models/Order.js';
import { AdvanceBooking } from '../models/AdvanceBooking.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ success: true, addresses });
});

export const addAddress = asyncHandler(async (req, res) => {
  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }
  const address = await Address.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, message: 'Address saved', address });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!address) throw new ApiError(404, 'Address not found');

  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }
  Object.assign(address, req.body);
  await address.save();
  res.json({ success: true, message: 'Address updated', address });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!address) throw new ApiError(404, 'Address not found');
  res.json({ success: true, message: 'Address removed' });
});

export const getAllCustomersAdmin = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = { role: 'customer' };
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const customers = await User.find(filter).sort({ createdAt: -1 }).lean();

  const enriched = await Promise.all(
    customers.map(async (cust) => {
      const [ordersCount, bookingsCount, spendAgg] = await Promise.all([
        Order.countDocuments({ user: cust._id }),
        AdvanceBooking.countDocuments({ user: cust._id }),
        Order.aggregate([
          { $match: { user: cust._id, orderStatus: { $ne: 'cancelled' } } },
          { $group: { _id: null, totalSpent: { $sum: '$totalAmount' } } },
        ]),
      ]);
      return {
        ...cust,
        ordersCount,
        bookingsCount,
        totalSpent: spendAgg[0]?.totalSpent || 0,
      };
    })
  );

  res.json({ success: true, count: enriched.length, customers: enriched });
});

export const getCustomerDetailsAdmin = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) throw new ApiError(404, 'Customer not found');

  const [orders, bookings, addresses] = await Promise.all([
    Order.find({ user: customer._id }).populate('items').sort({ createdAt: -1 }),
    AdvanceBooking.find({ user: customer._id }).sort({ createdAt: -1 }),
    Address.find({ user: customer._id }),
  ]);

  res.json({ success: true, customer, orders, bookings, addresses });
});

export const updateCustomerStatusAdmin = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) throw new ApiError(404, 'Customer not found');

  if (typeof req.body.isActive === 'boolean') customer.isActive = req.body.isActive;
  if (req.body.name) customer.name = req.body.name.trim();
  if (req.body.phone) customer.phone = req.body.phone.trim();
  await customer.save();

  res.json({ success: true, message: 'Customer updated', customer });
});

