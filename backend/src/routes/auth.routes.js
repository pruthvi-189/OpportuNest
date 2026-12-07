import { Router } from 'express';
import { forgotPassword, login, logout, me, register, resetPassword } from '../controllers/auth.controller.js';
import { attachOptionalUser, authenticateUser } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { loginSchema, registerSchema } from '../validators/schemas.js';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.post('/register', validate(registerSchema), asyncHandler(register));
router.post('/login', validate(loginSchema), asyncHandler(login));
router.post('/logout', authenticateUser, asyncHandler(logout));
router.get('/me', attachOptionalUser, asyncHandler(me));
router.post('/forgot-password', validate(z.object({ email: z.string().email() })), asyncHandler(forgotPassword));
router.post('/reset-password', validate(z.object({ token: z.string().min(20), password: z.string().min(10).max(128) })), asyncHandler(resetPassword));
export default router;
