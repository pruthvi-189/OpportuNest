import { Router } from 'express';
import { answerInterview, completeInterview, getFeedback, history, startInterview } from '../controllers/interview.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { z } from 'zod';
import { aiRateLimit } from '../middleware/aiRateLimit.middleware.js';

const router = Router();
router.use(authenticateUser, authorizeRoles('student'));
router.post('/start', aiRateLimit, validate(z.object({
  role: z.string().trim().min(2).max(100),
  category: z.enum(['Technical', 'HR', 'Behavioural', 'Programming']),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced'])
})), asyncHandler(startInterview));
router.post('/:id/answer', validate(z.object({ questionIndex: z.coerce.number().int().min(0), answer: z.string().max(10000) })), asyncHandler(answerInterview));
router.post('/:id/complete', aiRateLimit, asyncHandler(completeInterview));
router.get('/history', asyncHandler(history));
router.get('/:id/feedback', asyncHandler(getFeedback));
export default router;
