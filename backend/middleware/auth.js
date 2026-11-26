import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function getSecret() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new ApiError(503, 'Authentication is not configured. Set a random JWT_SECRET of at least 32 characters.');
  return process.env.JWT_SECRET;
}

export function sessionCookieOptions() {
  const sameSite = process.env.COOKIE_SAME_SITE || 'lax';
  const secure = process.env.COOKIE_SECURE === 'true';
  if (sameSite === 'none' && !secure) throw new ApiError(500, 'COOKIE_SECURE must be true when COOKIE_SAME_SITE is none.');
  return { httpOnly: true, secure, sameSite, path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 };
}

export function setSessionCookie(res, user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, getSecret(), { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  res.cookie('shopez_session', token, sessionCookieOptions());
}

export function clearSessionCookie(res) {
  const { maxAge: _maxAge, ...options } = sessionCookieOptions();
  res.clearCookie('shopez_session', options);
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.shopez_session || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null);
  if (!token) throw new ApiError(401, 'Please sign in to continue.');
  let payload;
  try { payload = jwt.verify(token, getSecret()); } catch { throw new ApiError(401, 'Your session has expired. Please sign in again.'); }
  const user = await User.findById(payload.sub).select('-password');
  if (!user) throw new ApiError(401, 'Your account is no longer available.');
  req.user = user;
  next();
});

export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') return next(new ApiError(403, 'Administrator access is required.'));
  next();
}
