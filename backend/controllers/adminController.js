import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { asyncHandler, sendData } from '../utils/asyncHandler.js';

export const dashboard = asyncHandler(async (_req, res) => {
  const [totalProducts, totalCustomers, totalOrders, sales, recentOrders] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments(),
    Order.aggregate([{ $match: { orderStatus: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(6).lean(),
  ]);
  return sendData(res, { totalProducts, totalCustomers, totalOrders, totalSales: Number((sales[0]?.total || 0).toFixed(2)), recentOrders });
});

export const listCustomers = asyncHandler(async (_req, res) => {
  const counts = await Order.aggregate([{ $group: { _id: '$user', orderCount: { $sum: 1 }, totalSpent: { $sum: '$totalAmount' } } }]);
  const countByUser = new Map(counts.map(row => [row._id.toString(), row]));
  const customers = await User.find({ role: 'customer' }).select('name email phone createdAt').sort({ createdAt: -1 }).limit(500).lean();
  const enriched = customers.map(user => ({ ...user, orderCount: countByUser.get(user._id.toString())?.orderCount || 0, totalSpent: countByUser.get(user._id.toString())?.totalSpent || 0 }));
  return sendData(res, enriched);
});
