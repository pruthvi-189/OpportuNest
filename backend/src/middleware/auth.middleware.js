import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function clearAuthCookie(res) {
  res.clearCookie('opportuNestToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });
}

export const authenticateUser = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.opportuNestToken || req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) throw new AppError('Authentication required.', 401);
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError('Invalid or expired authentication token.', 401);
  }
  const user = await User.findById(payload.id).select('-password -passwordResetToken -passwordResetExpires');
  if (!user || !user.isActive || (payload.version || 0) !== user.tokenVersion) {
    throw new AppError('This account is unavailable or the session has expired.', 401);
  }
  req.user = user;
  next();
});

export const attachOptionalUser = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.opportuNestToken || req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) {
    req.user = null;
    return next();
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    req.user = null;
    clearAuthCookie(res);
    return next();
  }

  const user = await User.findById(payload.id).select('-password -passwordResetToken -passwordResetExpires');
  if (!user || !user.isActive || (payload.version || 0) !== user.tokenVersion) {
    req.user = null;
    clearAuthCookie(res);
    return next();
  }
  req.user = user;
  next();
});

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new AppError('You are not authorized to perform this action.', 403));
    next();
  };
}
