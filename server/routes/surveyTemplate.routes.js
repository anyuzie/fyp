import express from 'express';
import SurveyTemplateController from '../controllers/surveyTemplate.controller.js';
import {
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
} from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticateCognito, attachAppUser, requireOnboardedUser);

router.route('/').get(SurveyTemplateController.getAll).post(SurveyTemplateController.create);

router
  .route('/:id')
  .get(SurveyTemplateController.getById)
  .put(SurveyTemplateController.update)
  .delete(SurveyTemplateController.delete);

export default router;
