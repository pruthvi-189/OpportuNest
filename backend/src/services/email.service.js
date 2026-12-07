import nodemailer from 'nodemailer';
import { AppError } from '../utils/AppError.js';

export async function sendPasswordResetEmail(email, resetUrl) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    throw new AppError('Password reset email is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASSWORD.', 503);
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Reset your OpportuNest password',
    text: `Use this link within 30 minutes to reset your password: ${resetUrl}`
  });
}
