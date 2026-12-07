import { Router } from 'express';
import { analyze, deleteResume, downloadResume, getResume, myResumes, uploadResume } from '../controllers/resume.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { resumeUpload } from '../middleware/upload.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { aiRateLimit } from '../middleware/aiRateLimit.middleware.js';

const router = Router();
router.use(authenticateUser, authorizeRoles('student'));
router.post('/upload', resumeUpload.single('resume'), asyncHandler(uploadResume));
router.get('/my-resumes', asyncHandler(myResumes));
router.get('/:id/file', asyncHandler(downloadResume));
router.get('/:id', asyncHandler(getResume));
router.post('/:id/analyze', aiRateLimit, asyncHandler(analyze));
router.delete('/:id', asyncHandler(deleteResume));
export default router;
