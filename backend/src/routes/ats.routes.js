import { Router } from 'express';
import { analyzeATS, atsReports, getATSReport } from '../controllers/resume.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { z } from 'zod';
import { aiRateLimit } from '../middleware/aiRateLimit.middleware.js';

const router = Router();
router.use(authenticateUser, authorizeRoles('student'));
router.post('/analyze', aiRateLimit, validate(z.object({ resumeId: z.string(), jobId: z.string() })), asyncHandler(analyzeATS));
router.get('/reports', asyncHandler(atsReports));
router.get('/reports/:id', asyncHandler(getATSReport));
export default router;
