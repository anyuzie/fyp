// routes/response.routes.js
import express from 'express';
import ResponseController from '../controllers/responses.controller.js';
import ResponseValidator from '../middleware/responses.validator.js';
import {
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
} from '../middleware/auth.middleware.js';

const router = express.Router();

// --- General Survey Responses Routes ---

router.route('/public').post(ResponseValidator.validateSubmission, ResponseController.create);

router
  .route('/')
  .post(
    authenticateCognito,
    attachAppUser,
    requireOnboardedUser,
    ResponseValidator.validateSubmission,
    ResponseController.create,
  );

// Bulk delete by IDs
router
  .route('/bulk')
  .delete(authenticateCognito, attachAppUser, requireOnboardedUser, ResponseController.deleteMany);

// ---  Specialized route for form-specific actions ---
router
  .route('/form/:formId')
  .get(authenticateCognito, attachAppUser, requireOnboardedUser, ResponseController.getByFormId)
  .delete(
    authenticateCognito,
    attachAppUser,
    requireOnboardedUser,
    ResponseController.deleteByForm,
  );

router.route('/public/form/:formId').get(ResponseController.getByFormIdPublic);

// --- Specific Survey Responses Routes (:id) ---
router
  .route('/:id')
  .get(authenticateCognito, attachAppUser, requireOnboardedUser, ResponseController.getOne)
  .delete(authenticateCognito, attachAppUser, requireOnboardedUser, ResponseController.delete);

export default router;
