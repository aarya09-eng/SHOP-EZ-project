import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler, sendData } from '../utils/asyncHandler.js';

export const listProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search?.trim()) filter.name = { $regex: req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const sortMap = { newest: { createdAt: -1 }, 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, rating: { rating: -1 } };
  const sort = sortMap[req.query.sort] || sortMap.newest;
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);
  return sendData(res, products, 200, { page, limit, total, pages: Math.ceil(total / limit) });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) throw new ApiError(404, 'That product could not be found.');
  return sendData(res, product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.validatedBody);
  return sendData(res, product, 201);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.validatedBody, { new: true, runValidators: true });
  if (!product) throw new ApiError(404, 'That product could not be found.');
  return sendData(res, product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'That product could not be found.');
  return sendData(res, { id: product.id, message: 'Product deleted.' });
});
