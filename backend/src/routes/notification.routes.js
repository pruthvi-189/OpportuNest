import { Router } from 'express';
import { listNotifications, markRead } from '../controllers/notification.controller.js';
import { authenticateUser } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticateUser);
router.get('/', asyncHandler(listNotifications));
router.patch('/:id/read', asyncHandler(markRead));
export default router;
