import test from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema, productSchema, cartSchema, orderSchema, statusSchema } from './validators.js';

const validOrder = { items: [{ productId: '64b64c5c5a5e8b2dcb6c1f10', quantity: 2 }], shippingAddress: { name: 'Avery Lane', phone: '5550100', address: '12 Market Street', city: 'Pune', state: 'Maharashtra', postalCode: '411001' }, paymentMethod: 'Cash on Delivery' };

test('public registration schema does not allow a client-selected role', () => {
  const parsed = registerSchema.safeParse({ name: 'Avery Lane', email: 'avery@example.com', password: 'a-long-test-password', role: 'admin' });
  assert.equal(parsed.success, false);
});

test('product discount must be lower than its regular price', () => {
  const parsed = productSchema.safeParse({ name: 'Example Product', description: 'A detailed product description with enough text.', price: 100, discountPrice: 100, category: 'Electronics', images: ['https://example.com/item.jpg'], stock: 2 });
  assert.equal(parsed.success, false);
});

test('cart quantities must be positive integers and at most 99', () => {
  assert.equal(cartSchema.safeParse({ items: [{ productId: '64b64c5c5a5e8b2dcb6c1f10', quantity: 0 }] }).success, false);
  assert.equal(cartSchema.safeParse({ items: [{ productId: '64b64c5c5a5e8b2dcb6c1f10', quantity: 100 }] }).success, false);
});

test('order schema accepts COD but rejects frontend prices and totals', () => {
  assert.equal(orderSchema.safeParse(validOrder).success, true);
  assert.equal(orderSchema.safeParse({ ...validOrder, totalAmount: 1 }).success, false);
  assert.equal(orderSchema.safeParse({ ...validOrder, paymentMethod: 'Online' }).success, false);
});

test('order status schema accepts only the supported states', () => {
  for (const orderStatus of ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']) assert.equal(statusSchema.safeParse({ orderStatus }).success, true);
  assert.equal(statusSchema.safeParse({ orderStatus: 'Paid' }).success, false);
});
