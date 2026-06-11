import express from 'express';
import SurveyController from '../controllers/survey.controller.js';
import SurveyValidator from '../middleware/survey.validator.js';
import { logSurveyPayloadSizes } from '../middleware/payloadDebug.middleware.js';
import {
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  optionalAuthenticateCognito,
  optionalAttachAppUser,
} from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(logSurveyPayloadSizes);

// Public listing
router.get('/public', SurveyController.getPublicSurveys);
router.get('/public/starred', SurveyController.getStarredSurvey);

// Mixed-access token route
router.get(
  '/token/:token',
  optionalAuthenticateCognito,
  optionalAttachAppUser,
  SurveyController.getByToken,
);

// Admin-only survey listing
router
  .route('/')
  .get(authenticateCognito, attachAppUser, requireOnboardedUser, SurveyController.getAllsurveys)
  .post(
    authenticateCognito,
    attachAppUser,
    requireOnboardedUser,
    SurveyValidator.validateCreate,
    SurveyController.createSurvey,
  );

// Parent survey list
router.get(
  '/parent',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  SurveyController.getParentSurveys,
);

// Admin-only get by id
router.get(
  '/:id',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  SurveyController.getById,
);

// Owner-managed routes
router.put(
  '/:id',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  SurveyValidator.validateUpdate,
  SurveyController.update,
);

router.delete(
  '/:id',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  SurveyController.delete,
);

router.patch(
  '/:id/status',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  SurveyController.updateStatus,
);

router.put(
  '/:id/star',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  SurveyController.setStarredSurvey,
);

export default router;
