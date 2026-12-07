import { Router } from 'express';
import { getProfile, getStudent, listStudents, updateProfile, updateStudent } from '../controllers/student.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.middleware.js';
import { studentProfileSchema } from '../validators/schemas.js';

const router = Router();
router.use(authenticateUser);
router.get('/profile', authorizeRoles('student'), asyncHandler(getProfile));
router.put('/profile', authorizeRoles('student'), validate(studentProfileSchema), asyncHandler(updateProfile));
router.get('/', authorizeRoles('placement_officer', 'admin'), asyncHandler(listStudents));
router.get('/:id', authorizeRoles('placement_officer', 'admin'), asyncHandler(getStudent));
router.put('/:id', authorizeRoles('admin'), validate(studentProfileSchema), asyncHandler(updateStudent));
export default router;
