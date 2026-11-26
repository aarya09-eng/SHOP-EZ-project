import mongoose from 'mongoose';

const orderLineSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  image: { type: String, default: '' },
  unitPrice: { type: Number, required: true, min: 0.01 },
  quantity: { type: Number, required: true, min: 1, max: 99 },
}, { _id: false });

const shippingAddressSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  phone: { type: String, required: true, trim: true, maxlength: 32 },
  address: { type: String, required: true, trim: true, maxlength: 300 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  state: { type: String, required: true, trim: true, maxlength: 100 },
  postalCode: { type: String, required: true, trim: true, maxlength: 20 },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  products: { type: [orderLineSchema], required: true, validate: { validator: value => value.length > 0, message: 'Order must contain at least one product.' } },
  shippingAddress: { type: shippingAddressSchema, required: true },
  totalAmount: { type: Number, required: true, min: 0.01 },
  paymentMethod: { type: String, enum: ['Cash on Delivery'], default: 'Cash on Delivery', required: true },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending', required: true },
  orderStatus: { type: String, enum: ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'], default: 'Pending', required: true, index: true },
}, { timestamps: true, versionKey: false });

orderSchema.index({ createdAt: -1 });
export default mongoose.model('Order', orderSchema);
