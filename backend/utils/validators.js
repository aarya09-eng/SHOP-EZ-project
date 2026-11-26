import { z } from 'zod';
import { PRODUCT_CATEGORIES } from '../models/Product.js';

const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID.');
const trimmed = max => z.string().trim().min(1).max(max);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
  phone: z.string().trim().max(32).optional().default(''),
}).strict();

export const loginSchema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128) }).strict();
export const productSchema = z.object({
  name: z.string().trim().min(2).max(140),
  description: z.string().trim().min(10).max(4000),
  price: z.coerce.number().positive(),
  discountPrice: z.union([z.coerce.number().positive(), z.null(), z.literal('')]).optional().transform(value => value === '' || value == null ? null : value),
  category: z.enum(PRODUCT_CATEGORIES),
  images: z.array(z.string().trim().min(1).max(4_000_000)).min(1).max(8),
  stock: z.coerce.number().int().min(0).max(100000),
  rating: z.coerce.number().min(0).max(5).optional(),
}).strict().refine(data => data.discountPrice == null || data.discountPrice < data.price, { message: 'Discount price must be lower than regular price.', path: ['discountPrice'] });
export const cartSchema = z.object({ items: z.array(z.object({ productId: id, quantity: z.coerce.number().int().min(1).max(99) }).strict()).max(100) }).strict();
export const orderSchema = z.object({
  items: z.array(z.object({ productId: id, quantity: z.coerce.number().int().min(1).max(99) }).strict()).min(1).max(50),
  shippingAddress: z.object({ name: trimmed(80).min(2), phone: trimmed(32), address: trimmed(300).min(5), city: trimmed(100), state: trimmed(100), postalCode: trimmed(20) }).strict(),
  paymentMethod: z.literal('Cash on Delivery'),
}).strict();
export const statusSchema = z.object({ orderStatus: z.enum(['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']) }).strict();
export const objectIdSchema = id;
