import express from 'express';
import OptInController from '../controllers/optIn.controller.js';
import {
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
} from '../middleware/auth.middleware.js';

const router = express.Router();

// Public: Submit opt-in
router.post('/opt-ins', OptInController.create);

// Protected: View all opt-ins
router.get(
  '/opt-ins',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  OptInController.getAll,
);

export default router;
