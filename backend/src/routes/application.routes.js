import { Router } from 'express';
import { apply, getApplication, listJobApplications, myApplications, updateStatus } from '../controllers/application.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { z } from 'zod';

const router = Router();
router.use(authenticateUser);
router.post('/', authorizeRoles('student'), validate(z.object({ jobId: z.string().min(1), resumeId: z.string().optional() })), asyncHandler(apply));
router.get('/my-applications', authorizeRoles('student'), asyncHandler(myApplications));
router.get('/job/:jobId', authorizeRoles('placement_officer', 'admin'), asyncHandler(listJobApplications));
router.get('/:id', asyncHandler(getApplication));
router.patch('/:id/status', authorizeRoles('placement_officer', 'admin'), validate(z.object({ status: z.string(), remarks: z.string().max(1000).optional() })), asyncHandler(updateStatus));
export default router;
