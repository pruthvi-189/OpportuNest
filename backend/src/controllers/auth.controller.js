import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Student from '../models/Student.js';
import { AppError } from '../utils/AppError.js';
import { sendPasswordResetEmail } from '../services/email.service.js';

const safeUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role });
function setAuthCookie(res, user) {
  const token = jwt.sign({ id: user.id, role: user.role, version: user.tokenVersion || 0 }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  res.cookie('opportuNestToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export async function register(req, res) {
  const { name, email, password, registrationNumber, department, graduationYear } = req.body;
  const user = await User.create({ name, email, password, role: 'student' });
  try {
    await Student.create({ userId: user._id, registrationNumber, department, graduationYear });
  } catch (error) {
    await User.findByIdAndDelete(user._id);
    throw error;
  }
  setAuthCookie(res, user);
  res.status(201).json({ success: true, data: { user: safeUser(user) } });
}

export async function login(req, res) {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) throw new AppError('Email or password is incorrect.', 401);
  if (!user.isActive) throw new AppError('This account is unavailable.', 403);
  if (req.body.portal && user.role !== req.body.portal) {
    throw new AppError('This account does not match the selected account type.', 403);
  }
  setAuthCookie(res, user);
  res.json({ success: true, data: { user: safeUser(user) } });
}

export async function logout(req, res) {
  await User.findByIdAndUpdate(req.user.id, { $inc: { tokenVersion: 1 } });
  res.clearCookie('opportuNestToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });
  res.json({ success: true, message: 'Signed out.' });
}

export function me(req, res) {
  res.json({ success: true, data: { user: req.user ? safeUser(req.user) : null } });
}

export async function forgotPassword(req, res) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    throw new AppError('Password reset email is not configured. Contact your administrator.', 503);
  }
  const user = await User.findOne({ email: req.body.email.toLowerCase() });
  if (user) {
    const rawToken = randomBytes(32).toString('hex');
    user.passwordResetToken = createHash('sha256').update(rawToken).digest('hex');
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    const base = process.env.CLIENT_URL || 'http://localhost:5173';
    await sendPasswordResetEmail(user.email, `${base}/reset-password?token=${rawToken}`);
  }
  res.json({ success: true, message: 'If that account exists, password reset instructions have been sent.' });
}

export async function resetPassword(req, res) {
  const tokenHash = createHash('sha256').update(req.body.token).digest('hex');
  const user = await User.findOne({ passwordResetToken: tokenHash, passwordResetExpires: { $gt: new Date() } })
    .select('+passwordResetToken +passwordResetExpires');
  if (!user) throw new AppError('This password reset link is invalid or expired.', 400);
  user.password = req.body.password;
  user.tokenVersion += 1;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  res.json({ success: true, message: 'Password updated. You can now sign in.' });
}
