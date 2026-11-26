import { Router } from 'express';
import multer from 'multer';
import { rateLimit } from 'express-rate-limit';
import { register, login, me, logout } from '../controllers/authController.js';
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js';
import { getCart, updateCart } from '../controllers/cartController.js';
import { createOrder, getMyOrders, getOrder, listOrders, updateOrderStatus } from '../controllers/orderController.js';
import { dashboard, listCustomers } from '../controllers/adminController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { requireDatabase } from '../middleware/databaseReady.js';
import { validateBody } from '../middleware/validate.js';
import { registerSchema, loginSchema, productSchema, cartSchema, orderSchema, statusSchema } from '../utils/validators.js';
import { asyncHandler, sendData } from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { databaseStatus } from '../config/dbStatus.js';
import { detectSupportedImageType } from '../utils/imageValidation.js';

const router = Router();
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: 'draft-8', legacyHeaders: false, message: { success: false, message: 'Too many attempts. Please try again in a few minutes.' } });
const imageUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024, files: 1 }, fileFilter: (_req, file, done) => {
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype)) return done(new ApiError(400, 'Choose a JPG, PNG, WebP or GIF image.'));
  done(null, true);
} });

router.get('/health', (_req, res) => sendData(res, { service: 'ShopEZ API', database: databaseStatus() }));

const auth = Router();
auth.post('/register', authLimit, requireDatabase, validateBody(registerSchema), register);
auth.post('/login', authLimit, requireDatabase, validateBody(loginSchema), login);
auth.get('/me', requireAuth, requireDatabase, me);
auth.post('/logout', logout);
router.use('/auth', auth);

const products = Router();
products.get('/', requireDatabase, listProducts);
products.get('/:id', requireDatabase, getProduct);
products.post('/', requireAuth, requireDatabase, requireAdmin, validateBody(productSchema), createProduct);
products.put('/:id', requireAuth, requireDatabase, requireAdmin, validateBody(productSchema), updateProduct);
products.delete('/:id', requireAuth, requireDatabase, requireAdmin, deleteProduct);
router.use('/products', products);

router.post('/admin/products/upload', requireAuth, requireDatabase, requireAdmin, imageUpload.single('image'), asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose an image to upload.');
  const detectedType = await detectSupportedImageType(req.file.buffer);
  if (!detectedType || detectedType.mime !== req.file.mimetype) throw new ApiError(400, 'The image content must match a JPG, PNG, WebP or GIF file.');
  return sendData(res, { url: `data:${detectedType.mime};base64,${req.file.buffer.toString('base64')}` }, 201);
}));
router.get('/admin/dashboard', requireAuth, requireDatabase, requireAdmin, dashboard);
router.get('/admin/users', requireAuth, requireDatabase, requireAdmin, listCustomers);

router.get('/cart', requireAuth, requireDatabase, getCart);
router.put('/cart', requireAuth, requireDatabase, validateBody(cartSchema), updateCart);

const orders = Router();
orders.post('/', requireAuth, requireDatabase, validateBody(orderSchema), createOrder);
orders.get('/my-orders', requireAuth, requireDatabase, getMyOrders);
orders.get('/', requireAuth, requireDatabase, requireAdmin, listOrders);
orders.get('/:id', requireAuth, requireDatabase, getOrder);
orders.put('/:id/status', requireAuth, requireDatabase, requireAdmin, validateBody(statusSchema), updateOrderStatus);
router.use('/orders', orders);

export default router;
