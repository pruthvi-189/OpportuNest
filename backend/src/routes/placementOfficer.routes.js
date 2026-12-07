import { Router } from 'express';
import { z } from 'zod';
import { createOfficer, listOfficers } from '../controllers/placementOfficer.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticateUser, authorizeRoles('admin'));
router.get('/', asyncHandler(listOfficers));
router.post('/', validate(z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(10).max(128),
  institution: z.string().trim().max(150).optional(),
  employeeId: z.string().trim().max(40).optional(),
  department: z.string().trim().max(100).optional(),
  designation: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(30).optional()
})), asyncHandler(createOfficer));
export default router;
