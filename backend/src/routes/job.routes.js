import { Router } from 'express';
import { createJob, deleteJob, eligibility, getJob, listJobs, updateJob } from '../controllers/job.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { jobSchema } from '../validators/schemas.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticateUser);
router.get('/', asyncHandler(listJobs));
router.post('/', authorizeRoles('placement_officer', 'admin'), validate(jobSchema), asyncHandler(createJob));
router.get('/:id/eligibility', authorizeRoles('student'), asyncHandler(eligibility));
router.get('/:id', asyncHandler(getJob));
router.put('/:id', authorizeRoles('placement_officer', 'admin'), validate(jobSchema.partial()), asyncHandler(updateJob));
router.delete('/:id', authorizeRoles('placement_officer', 'admin'), asyncHandler(deleteJob));
export default router;
