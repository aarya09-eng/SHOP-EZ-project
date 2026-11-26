import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
dotenv.config({ path: path.join(root, '.env') });

const photo = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=82`;
const products = [
  { name: 'Studio Wireless Headphones', category: 'Electronics', price: 7999, discountPrice: 6499, stock: 28, rating: 4.8, images: [photo('photo-1505740420928-5e560c06d30e')], description: 'Comfort-first over-ear headphones with rich balanced sound, soft cushions and a long-lasting battery for daily listening.' },
  { name: 'Soundwave Mini Speaker', category: 'Electronics', price: 4599, discountPrice: 3799, stock: 42, rating: 4.6, images: [photo('photo-1608043152269-423dbba4e7e1')], description: 'A compact wireless speaker with room-filling audio, simple controls and a travel-ready fabric finish.' },
  { name: 'Everyday Smart Watch', category: 'Electronics', price: 6999, discountPrice: 5799, stock: 35, rating: 4.4, images: [photo('photo-1523275335684-37898b6baf30')], description: 'Keep your day in view with a bright display, activity tracking, quick notifications and a comfortable all-day strap.' },
  { name: 'AirLite Laptop 14', category: 'Electronics', price: 64999, discountPrice: 59999, stock: 12, rating: 4.7, images: [photo('photo-1496181133206-80ce9b88a853')], description: 'A slim everyday laptop for focused work, streaming and study, with a crisp display and a thoughtfully portable build.' },
  { name: 'Pocket Mirrorless Camera', category: 'Electronics', price: 42999, discountPrice: 39999, stock: 9, rating: 4.7, images: [photo('photo-1516035069371-29a1b244cc32')], description: 'Capture weekend moments with a versatile mirrorless camera body, clear controls and an easy-to-carry design.' },
  { name: 'Slate 10 Tablet', category: 'Electronics', price: 22999, discountPrice: null, stock: 18, rating: 4.5, images: [photo('photo-1544244015-0df4b3ffc6b0')], description: 'A lightweight tablet for reading, sketching and screen time, with an expansive display and all-day portability.' },
  { name: 'Cloudstep Everyday Sneakers', category: 'Fashion', price: 4999, discountPrice: 3999, stock: 56, rating: 4.8, images: [photo('photo-1542291026-7eec264c27ff')], description: 'Easy-to-style sneakers with a cushioned footbed, breathable upper and supportive fit for busy days.' },
  { name: 'Cityline Canvas Backpack', category: 'Fashion', price: 3299, discountPrice: 2699, stock: 44, rating: 4.6, images: [photo('photo-1553062407-98eeb64c6a62')], description: 'A clean everyday backpack with practical pockets, padded shoulder straps and space for your daily essentials.' },
  { name: 'Weekend Cotton Overshirt', category: 'Fashion', price: 3799, discountPrice: null, stock: 31, rating: 4.4, images: [photo('photo-1543076447-215ad9ba6923')], description: 'A relaxed cotton overshirt with a versatile fit that layers easily over tees from weekdays to weekends.' },
  { name: 'Soft Knit Lounge Set', category: 'Fashion', price: 4499, discountPrice: 3599, stock: 25, rating: 4.5, images: [photo('photo-1483985988355-763728e1935b')], description: 'An easy soft-knit matching set designed for relaxed days, with a flattering drape and comfortable feel.' },
  { name: 'Sculpt Table Lamp', category: 'Home and Kitchen', price: 2899, discountPrice: 2299, stock: 38, rating: 4.7, images: [photo('photo-1507473885765-e6ed057f782c')], description: 'A warm, sculptural lamp that brings calm ambient light to a bedside table, reading nook or work surface.' },
  { name: 'Arc Lounge Chair', category: 'Home and Kitchen', price: 13999, discountPrice: null, stock: 7, rating: 4.6, images: [photo('photo-1503602642458-232111445657')], description: 'A quietly modern accent chair with a welcoming silhouette, supportive seat and a finish made for everyday living.' },
  { name: 'Linen Tableware Set', category: 'Home and Kitchen', price: 2199, discountPrice: 1799, stock: 51, rating: 4.5, images: [photo('photo-1514228742587-6b1558fcca3d')], description: 'A versatile tabletop set for everyday meals, with understated tones that mix naturally with your existing pieces.' },
  { name: 'Weekend Pour-Over Kit', category: 'Home and Kitchen', price: 2499, discountPrice: 1999, stock: 21, rating: 4.8, images: [photo('photo-1495474472287-4d71bcdd2085')], description: 'A considered pour-over set for slow mornings, with an easy-clean brewer and a generous serving carafe.' },
  { name: 'Soft Form Cushion Pair', category: 'Home and Kitchen', price: 1799, discountPrice: null, stock: 63, rating: 4.3, images: [photo('photo-1600210492486-724fe5c67fb0')], description: 'Give a sofa or favorite chair a quick refresh with two plush cushions in a versatile, textured finish.' },
  { name: 'Daily Dew Skincare Set', category: 'Beauty', price: 2899, discountPrice: 2399, stock: 47, rating: 4.7, images: [photo('photo-1608248543803-ba4f8c70ae0b')], description: 'A simple daily skincare duo created to cleanse gently and leave skin feeling comfortable and refreshed.' },
  { name: 'Citrus Bloom Eau de Parfum', category: 'Beauty', price: 3499, discountPrice: null, stock: 22, rating: 4.6, images: [photo('photo-1592945403244-b3fbafd7f539')], description: 'A bright, easy-to-wear fragrance with sparkling citrus up top and a soft, warm finish for everyday use.' },
  { name: 'Cloud Touch Hand Cream', category: 'Beauty', price: 699, discountPrice: 549, stock: 86, rating: 4.4, images: [photo('photo-1601049541289-9b1b7bbbfe19')], description: 'A pocket-sized hand cream with a fast-absorbing feel, made for a little care at your desk or on the go.' },
  { name: 'Minimalist Gold Hoops', category: 'Accessories', price: 1599, discountPrice: 1299, stock: 67, rating: 4.8, images: [photo('photo-1611652022419-a9419f74343d')], description: 'Lightweight everyday hoops with a polished finish and an understated profile that pairs with everything.' },
  { name: 'Classic Tortoise Sunglasses', category: 'Accessories', price: 2299, discountPrice: 1899, stock: 34, rating: 4.5, images: [photo('photo-1511499767150-a48a237f0083')], description: 'A timeless frame with comfortable temples and an easy-to-wear shape for sunny commutes and holidays.' },
  { name: 'Field Notes Leather Wallet', category: 'Accessories', price: 1999, discountPrice: null, stock: 41, rating: 4.4, images: [photo('photo-1627123424574-724758594e93')], description: 'A slim everyday wallet that keeps the essentials close with a refined finish and a comfortable pocket profile.' },
  { name: 'Trailmark Insulated Bottle', category: 'Accessories', price: 1299, discountPrice: 999, stock: 73, rating: 4.7, images: [photo('photo-1602143407151-7111542de6e8')], description: 'A reusable insulated bottle for commutes and day trips, with a leak-resistant lid and an easy-grip shape.' },
  { name: 'Everyday Leather Watch', category: 'Accessories', price: 5499, discountPrice: 4699, stock: 19, rating: 4.6, images: [photo('photo-1524592094714-0f0654e20314')], description: 'A clean, versatile watch with a simple dial, comfortable strap and an understated look that works all week.' },
  { name: 'Soft Carry Crossbody', category: 'Accessories', price: 2799, discountPrice: null, stock: 29, rating: 4.5, images: [photo('photo-1584917865442-de89df76afd3')], description: 'A compact crossbody bag with room for daily essentials, an adjustable strap and a versatile soft-structured shape.' },
  { name: 'Studio Desk Organizer', category: 'Home and Kitchen', price: 1199, discountPrice: 899, stock: 57, rating: 4.3, images: [photo('photo-1497366216548-37526070297c')], description: 'Tidy your everyday workspace with a compact organizer designed to keep small essentials easy to reach.' },
];

if (!process.env.MONGODB_URI) {
  console.error('Set MONGODB_URI in the repository-root .env before seeding products.');
  process.exit(1);
}
try {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'shopez' });
  const operations = products.map(product => ({ updateOne: { filter: { name: product.name }, update: { $set: product }, upsert: true } }));
  const result = await Product.bulkWrite(operations, { ordered: false });
  console.info(`Seed complete: ${result.upsertedCount} created, ${result.modifiedCount} updated. Existing unrelated products were left unchanged.`);
} catch (error) {
  console.error(`Product seed failed (${error.name || 'unknown error'}).`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
