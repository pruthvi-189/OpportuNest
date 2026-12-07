import { Router } from 'express';
import { createTest, getTest, listTests, myResults, submitTest } from '../controllers/aptitude.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.middleware.js';
import { z } from 'zod';

const testSchema = z.object({
  title: z.string().trim().min(3).max(150),
  category: z.enum(['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation']),
  description: z.string().max(1000).optional(),
  duration: z.coerce.number().int().min(1).max(240),
  status: z.enum(['Draft', 'Published', 'Closed']).default('Published'),
  questions: z.array(z.object({
    prompt: z.string().min(5),
    options: z.array(z.string().min(1)).min(2).max(6),
    correctAnswer: z.coerce.number().int().min(0),
    explanation: z.string().optional(),
    marks: z.coerce.number().int().min(1).default(1)
  })).min(1)
}).superRefine((test, context) => {
  test.questions.forEach((question, index) => {
    if (question.correctAnswer >= question.options.length) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ['questions', index, 'correctAnswer'], message: 'Correct answer must match an option.' });
    }
  });
});
const submissionSchema = z.object({
  answers: z.array(z.object({ questionId: z.string(), selectedAnswer: z.coerce.number().int().min(0) })),
  timeTaken: z.coerce.number().min(0).optional()
});

const router = Router();
router.use(authenticateUser);
router.get('/tests', asyncHandler(listTests));
router.post('/tests', authorizeRoles('placement_officer', 'admin'), validate(testSchema), asyncHandler(createTest));
router.get('/tests/:id', asyncHandler(getTest));
router.post('/tests/:id/submit', authorizeRoles('student'), validate(submissionSchema), asyncHandler(submitTest));
router.get('/results', authorizeRoles('student'), asyncHandler(myResults));
export default router;
