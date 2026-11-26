import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeProductQuantities, MAX_LINE_QUANTITY } from './quantity.js';
import { canTransitionOrderStatus } from './orderStatus.js';
import { detectSupportedImageType } from './imageValidation.js';

test('duplicate cart lines are merged and capped at the checkout quantity limit', () => {
  const { merged, overLimitProductId } = mergeProductQuantities([
    { productId: 'p1', quantity: 50 },
    { productId: 'p1', quantity: 49 },
    { productId: 'p2', quantity: 2 },
  ]);
  assert.equal(merged.get('p1'), MAX_LINE_QUANTITY);
  assert.equal(merged.get('p2'), 2);
  assert.equal(overLimitProductId, null);

  const overflow = mergeProductQuantities([
    { productId: 'p1', quantity: 99 },
    { productId: 'p1', quantity: 1 },
  ]);
  assert.equal(overflow.overLimitProductId, 'p1');
});

test('order status changes allow forward progress and cancellation only before shipment', () => {
  assert.equal(canTransitionOrderStatus('Pending', 'Confirmed'), true);
  assert.equal(canTransitionOrderStatus('Confirmed', 'Shipped'), true);
  assert.equal(canTransitionOrderStatus('Shipped', 'Delivered'), true);
  assert.equal(canTransitionOrderStatus('Pending', 'Cancelled'), true);
  assert.equal(canTransitionOrderStatus('Confirmed', 'Cancelled'), true);
  assert.equal(canTransitionOrderStatus('Delivered', 'Pending'), false);
  assert.equal(canTransitionOrderStatus('Delivered', 'Cancelled'), false);
  assert.equal(canTransitionOrderStatus('Shipped', 'Cancelled'), false);
  assert.equal(canTransitionOrderStatus('Cancelled', 'Pending'), false);
  assert.equal(canTransitionOrderStatus('Pending', 'Pending'), true);
});

test('only supported raster file signatures are accepted for uploads', async () => {
  const tinyPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/gQAAAABJRU5ErkJggg==', 'base64');
  assert.equal((await detectSupportedImageType(tinyPng))?.mime, 'image/png');
  assert.equal(await detectSupportedImageType(Buffer.from('not an image')), null);
  assert.equal(await detectSupportedImageType(Buffer.alloc(0)), null);
});
