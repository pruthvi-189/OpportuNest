import { Router } from 'express';
import { adminAnalytics, studentAnalytics } from '../controllers/analytics.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticateUser);
router.get('/admin', authorizeRoles('admin', 'placement_officer'), asyncHandler(adminAnalytics));
router.get('/placements', authorizeRoles('admin', 'placement_officer'), asyncHandler(adminAnalytics));
router.get('/student', authorizeRoles('student'), asyncHandler(studentAnalytics));
export default router;
