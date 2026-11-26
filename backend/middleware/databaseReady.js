import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';

export function requireDatabase(_req, _res, next) {
  if (mongoose.connection.readyState !== 1) return next(new ApiError(503, 'ShopEZ data is temporarily unavailable. Configure and connect MongoDB Atlas, then try again.'));
  next();
}
