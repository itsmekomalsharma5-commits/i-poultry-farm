import { Order } from '../models/Order.js';
import { OrderItem } from '../models/OrderItem.js';
import { AdvanceBooking } from '../models/AdvanceBooking.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';

export const getDashboardSummaryService = async (lowStockThreshold = 15) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    totalOrders,
    todaysOrders,
    totalCustomers,
    totalBookings,
    pendingBookings,
    totalProducts,
    revenueAgg,
    products,
    recentOrders,
    recentBookings,
  ] = await Promise.all([
    Order.countDocuments({ orderStatus: { $ne: 'cancelled' } }),
    Order.countDocuments({ createdAt: { $gte: startOfToday }, orderStatus: { $ne: 'cancelled' } }),
    User.countDocuments({ role: 'customer' }),
    AdvanceBooking.countDocuments(),
    AdvanceBooking.countDocuments({ status: 'Booking Requested' }),
    Product.countDocuments({ isActive: true }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          paidRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0],
            },
          },
        },
      },
    ]),
    Product.find({ isActive: true }).lean(),
    Order.find().sort({ createdAt: -1 }).limit(5).populate('items').lean(),
    AdvanceBooking.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const lowStockItems = [];
  const outOfStockItems = [];

  for (const prod of products) {
    for (const variant of prod.qualityVariants || []) {
      const threshold = variant.lowStockThreshold ?? lowStockThreshold;
      if (variant.stock === 0) {
        outOfStockItems.push({
          productId: prod._id,
          productName: prod.name,
          categorySlug: prod.categorySlug,
          qualityName: variant.qualityName,
          stock: variant.stock,
          reservedFutureStock: variant.reservedFutureStock || 0,
        });
      } else if (variant.stock <= threshold) {
        lowStockItems.push({
          productId: prod._id,
          productName: prod.name,
          categorySlug: prod.categorySlug,
          qualityName: variant.qualityName,
          stock: variant.stock,
          threshold,
        });
      }
    }
  }

  return {
    totalOrders,
    todaysOrders,
    totalCustomers,
    totalBookings,
    pendingBookings,
    totalProducts,
    lowStockCount: lowStockItems.length,
    outOfStockCount: outOfStockItems.length,
    lowStockItems,
    outOfStockItems,
    totalRevenue: revenueAgg[0]?.totalRevenue || 0,
    paidRevenue: revenueAgg[0]?.paidRevenue || 0,
    recentOrders,
    recentBookings,
  };
};

export const getComprehensiveReportsService = async ({ days = 30 } = {}) => {
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - Number(days));

  const [dailySales, monthlySales, productWiseSales, bookingBreakdown, customerReport, products] =
    await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: sinceDate }, orderStatus: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            orders: { $sum: 1 },
            revenue: { $sum: '$totalAmount' },
          },
        },
        { $sort: { _id: -1 } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            orders: { $sum: 1 },
            revenue: { $sum: '$totalAmount' },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 12 },
      ]),
      OrderItem.aggregate([
        {
          $lookup: {
            from: 'orders',
            localField: 'order',
            foreignField: '_id',
            as: 'orderDoc',
          },
        },
        { $unwind: '$orderDoc' },
        { $match: { 'orderDoc.orderStatus': { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { product: '$product', productName: '$productName', categorySlug: '$categorySlug' },
            unitsSold: { $sum: '$quantity' },
            revenue: { $sum: '$lineTotal' },
          },
        },
        { $sort: { revenue: -1 } },
      ]),
      AdvanceBooking.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            estimatedValue: { $sum: '$estimatedTotal' },
            totalQuantity: { $sum: '$quantity' },
          },
        },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: '$user',
            customerName: { $first: '$customerSnapshot.name' },
            customerEmail: { $first: '$customerSnapshot.email' },
            ordersCount: { $sum: 1 },
            totalSpent: { $sum: '$totalAmount' },
            lastOrderDate: { $max: '$createdAt' },
          },
        },
        { $sort: { totalSpent: -1 } },
        { $limit: 25 },
      ]),
      Product.find({ isActive: true }).lean(),
    ]);

  const inventoryReport = products.flatMap((prod) =>
    (prod.qualityVariants || []).map((v) => ({
      productId: prod._id,
      productName: prod.name,
      categorySlug: prod.categorySlug,
      qualityName: v.qualityName,
      unit: prod.unit,
      immediateStock: v.stock,
      reservedFutureStock: v.reservedFutureStock || 0,
      unitPrice: v.price,
      stockValue: Math.round(v.stock * v.price * 100) / 100,
    }))
  );

  return {
    dailySales,
    monthlySales,
    productWiseSales: productWiseSales.map((p) => ({
      productId: p._id.product,
      productName: p._id.productName,
      categorySlug: p._id.categorySlug,
      unitsSold: p.unitsSold,
      revenue: p.revenue,
    })),
    bookingBreakdown,
    inventoryReport,
    customerReport,
  };
};

