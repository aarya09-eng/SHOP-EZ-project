import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import User from '../models/User.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
dotenv.config({ path: path.join(root, '.env') });
const { MONGODB_URI, INITIAL_ADMIN_NAME, INITIAL_ADMIN_EMAIL, INITIAL_ADMIN_PASSWORD } = process.env;
if (!MONGODB_URI || !INITIAL_ADMIN_NAME || !INITIAL_ADMIN_EMAIL || !INITIAL_ADMIN_PASSWORD) {
  console.error('Set MONGODB_URI and one-time INITIAL_ADMIN_NAME, INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD in the repository-root .env before running this command.');
  process.exit(1);
}
if (INITIAL_ADMIN_PASSWORD.length < 12) {
  console.error('Initial administrator password must contain at least 12 characters.');
  process.exit(1);
}
try {
  await mongoose.connect(MONGODB_URI, { dbName: 'shopez' });
  const email = INITIAL_ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role === 'admin') console.error('An administrator already exists for that email; no account was changed.');
    else console.error('That email belongs to a customer; choose another email for the initial administrator.');
    process.exitCode = 1;
  } else {
    const user = await User.create({ name: INITIAL_ADMIN_NAME.trim(), email, password: INITIAL_ADMIN_PASSWORD, role: 'admin' });
    console.info(`Initial administrator created for ${user.email}. Remove INITIAL_ADMIN_* values from .env now.`);
  }
} catch (error) {
  console.error(`Could not create initial administrator (${error.name || 'unknown error'}).`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
