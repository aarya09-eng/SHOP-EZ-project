import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler, sendData } from '../utils/asyncHandler.js';
import { MAX_LINE_QUANTITY, mergeProductQuantities } from '../utils/quantity.js';
import { canTransitionOrderStatus } from '../utils/orderStatus.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { merged, overLimitProductId } = mergeProductQuantities(req.validatedBody.items);
  if (overLimitProductId) throw new ApiError(400, `A product quantity cannot exceed ${MAX_LINE_QUANTITY}.`);
  const session = await mongoose.startSession();
  let order;
  try {
    await session.withTransaction(async () => {
      const ids = [...merged.keys()];
      const products = await Product.find({ _id: { $in: ids } }).session(session);
      if (products.length !== ids.length) throw new ApiError(400, 'One or more products are no longer available. Refresh your cart and try again.');
      const byId = new Map(products.map(product => [product.id, product]));
      const orderLines = [];
      let totalAmount = 0;
      for (const [productId, quantity] of merged) {
        const product = byId.get(productId);
        if (product.stock < quantity) throw new ApiError(409, `${product.name} has only ${product.stock} available.`);
        const unitPrice = product.discountPrice ?? product.price;
        totalAmount += unitPrice * quantity;
        orderLines.push({ product: product._id, name: product.name, image: product.images[0] || '', unitPrice, quantity });
      }
      for (const line of orderLines) {
        const result = await Product.updateOne({ _id: line.product, stock: { $gte: line.quantity } }, { $inc: { stock: -line.quantity } }, { session });
        if (result.modifiedCount !== 1) throw new ApiError(409, `Stock changed for ${line.name}. Refresh your cart and try again.`);
      }
      [order] = await Order.create([{
        user: req.user._id,
        products: orderLines,
        shippingAddress: req.validatedBody.shippingAddress,
        totalAmount: Number(totalAmount.toFixed(2)),
        paymentMethod: 'Cash on Delivery',
        paymentStatus: 'Pending',
        orderStatus: 'Pending',
      }], { session });
      await User.updateOne({ _id: req.user._id }, { $set: { cartItems: [] } }, { session });
    });
  } finally {
    await session.endSession();
  }
  const populated = await Order.findById(order._id).populate('user', 'name email phone');
  return sendData(res, populated, 201);
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 }).lean();
  return sendData(res, orders);
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone').lean();
  if (!order) throw new ApiError(404, 'That order could not be found.');
  if (req.user.role !== 'admin' && order.user._id.toString() !== req.user.id) throw new ApiError(403, 'You cannot view this order.');
  return sendData(res, order);
});

export const listOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find().populate('user', 'name email phone').sort({ createdAt: -1 }).limit(200).lean();
  return sendData(res, orders);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const nextStatus = req.validatedBody.orderStatus;
  const session = await mongoose.startSession();
  let updatedOrderId;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(req.params.id).session(session);
      if (!order) throw new ApiError(404, 'That order could not be found.');
      if (!canTransitionOrderStatus(order.orderStatus, nextStatus)) {
        throw new ApiError(409, `Cannot change an order from ${order.orderStatus} to ${nextStatus}.`);
      }
      updatedOrderId = order._id;
      if (order.orderStatus === nextStatus) return;
      if (nextStatus === 'Cancelled') {
        for (const line of order.products) {
          await Product.updateOne({ _id: line.product }, { $inc: { stock: line.quantity } }, { session });
        }
      }
      order.orderStatus = nextStatus;
      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }
  const updated = await Order.findById(updatedOrderId).populate('user', 'name email phone').lean();
  if (!updated) throw new ApiError(404, 'That order could not be found.');
  return sendData(res, updated);
});
