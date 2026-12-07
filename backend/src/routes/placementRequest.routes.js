import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import {
  approvePlacementRequest,
  listPlacementRequests,
  rejectPlacementRequest,
  submitPlacementRequest
} from '../controllers/placementRequest.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { placementRequestSchema } from '../validators/schemas.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.post(
  '/',
  rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false }),
  validate(placementRequestSchema),
  asyncHandler(submitPlacementRequest)
);
router.use(authenticateUser, authorizeRoles('admin'));
router.get('/', asyncHandler(listPlacementRequests));
router.post('/:id/approve', validate(z.object({ password: z.string().min(10).max(128) })), asyncHandler(approvePlacementRequest));
router.post('/:id/reject', asyncHandler(rejectPlacementRequest));

export default router;
