import { Router } from 'express';
import { createCompany, deleteCompany, getCompany, listCompanies, updateCompany } from '../controllers/company.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { companySchema } from '../validators/schemas.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticateUser);
router.get('/', asyncHandler(listCompanies));
router.post('/', authorizeRoles('placement_officer', 'admin'), validate(companySchema), asyncHandler(createCompany));
router.get('/:id', asyncHandler(getCompany));
router.put('/:id', authorizeRoles('placement_officer', 'admin'), validate(companySchema.partial()), asyncHandler(updateCompany));
router.delete('/:id', authorizeRoles('admin'), asyncHandler(deleteCompany));
export default router;
