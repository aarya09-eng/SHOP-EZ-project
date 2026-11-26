import Product from '../models/Product.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler, sendData } from '../utils/asyncHandler.js';
import { MAX_LINE_QUANTITY, mergeProductQuantities } from '../utils/quantity.js';

export const getCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate({ path: 'cartItems.product', select: 'name price discountPrice category images stock rating' });
  const items = user.cartItems.filter(line => line.product).map(line => ({ product: line.product, quantity: line.quantity }));
  return sendData(res, { items });
});

export const updateCart = asyncHandler(async (req, res) => {
  const { merged, overLimitProductId } = mergeProductQuantities(req.validatedBody.items);
  if (overLimitProductId) throw new ApiError(400, `A product quantity cannot exceed ${MAX_LINE_QUANTITY}.`);
  const ids = [...merged.keys()];
  const products = await Product.find({ _id: { $in: ids } });
  if (products.length !== ids.length) throw new ApiError(400, 'One or more cart products are no longer available. Refresh your cart and try again.');
  const byId = new Map(products.map(product => [product.id, product]));
  const lines = ids.map(productId => {
    const product = byId.get(productId);
    const quantity = merged.get(productId);
    if (quantity > product.stock) throw new ApiError(409, `${product.name} has only ${product.stock} available.`);
    return { product: product._id, quantity };
  });
  const user = await User.findByIdAndUpdate(req.user.id, { cartItems: lines }, { new: true }).populate({ path: 'cartItems.product', select: 'name price discountPrice category images stock rating' });
  return sendData(res, { items: user.cartItems.filter(line => line.product).map(line => ({ product: line.product, quantity: line.quantity })) });
});
