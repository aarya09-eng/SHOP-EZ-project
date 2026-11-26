import mongoose from 'mongoose';

export const PRODUCT_CATEGORIES = ['Electronics', 'Fashion', 'Home and Kitchen', 'Beauty', 'Accessories'];

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 140 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 4000 },
  price: { type: Number, required: true, min: 0.01 },
  discountPrice: { type: Number, min: 0.01, default: null, validate: { validator(value) { return value == null || value < this.price; }, message: 'Discount price must be lower than regular price.' } },
  category: { type: String, required: true, enum: PRODUCT_CATEGORIES, index: true },
  images: { type: [String], required: true, validate: { validator: value => value.length > 0, message: 'At least one product image is required.' } },
  stock: { type: Number, required: true, min: 0, max: 100000, validate: Number.isInteger },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
}, { timestamps: true, versionKey: false });

productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ createdAt: -1 });

export default mongoose.model('Product', productSchema);
