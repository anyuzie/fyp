import express from 'express';
import SchoolController from '../controllers/school.controller.js';
import SchoolValidator from '../middleware/school.validator.js';
import {
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
} from '../middleware/auth.middleware.js';

const router = express.Router();

// --- General School Routes ---
router.get('/', authenticateCognito, attachAppUser, SchoolController.getAll);

router.get(
  '/:id',
  authenticateCognito,
  attachAppUser,
  SchoolValidator.validateId,
  SchoolController.getById,
);

router.use(authenticateCognito, attachAppUser, requireOnboardedUser);

router.post('/', SchoolValidator.validateCreate, SchoolController.create);

// --- Query / Filter ---
router.post('/search', SchoolValidator.validateSearch, SchoolController.search);

// --- Status Update ---
router.patch(
  '/:id/status',
  SchoolValidator.validateId,
  SchoolValidator.validateStatus,
  SchoolController.updateStatus,
);

// --- Specific School Routes ---
router.put(
  '/:id',
  SchoolValidator.validateId,
  SchoolValidator.validateUpdate,
  SchoolController.update,
);
router.delete('/:id', SchoolValidator.validateId, SchoolController.delete);

export default router;
