import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler, sendData } from '../utils/asyncHandler.js';
import { clearSessionCookie, setSessionCookie } from '../middleware/auth.js';

const publicUser = user => ({ id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, createdAt: user.createdAt });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.validatedBody;
  const exists = await User.exists({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, 'An account with this email already exists.');
  const user = await User.create({ name, email: email.toLowerCase(), password, phone });
  setSessionCookie(res, user);
  return sendData(res, { user: publicUser(user) }, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validatedBody;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Email or password is incorrect.');
  setSessionCookie(res, user);
  return sendData(res, { user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => sendData(res, { user: publicUser(req.user) }));

export const logout = asyncHandler(async (_req, res) => {
  clearSessionCookie(res);
  return sendData(res, { message: 'You are signed out.' });
});
