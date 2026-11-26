import test from 'node:test';
import assert from 'node:assert/strict';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

function callMiddleware(run, request) {
  return new Promise(resolve => run(request, {}, error => resolve(error || null)));
}

test('request without a session is rejected before a database lookup', async () => {
  const error = await callMiddleware(requireAuth, { cookies: {}, headers: {} });
  assert.equal(error?.statusCode, 401);
});

test('admin middleware rejects a customer role on the server', async () => {
  const error = await callMiddleware(requireAdmin, { user: { role: 'customer' } });
  assert.equal(error?.statusCode, 403);
});

test('admin middleware accepts an administrator role', async () => {
  const error = await callMiddleware(requireAdmin, { user: { role: 'admin' } });
  assert.equal(error, null);
});

test('admin middleware rejects a missing authenticated user', async () => {
  const error = await callMiddleware(requireAdmin, {});
  assert.equal(error?.statusCode, 403);
});
