// routes/user.routes.js
import express from 'express';
import UserController from '../controllers/user.controller.js';
import UserValidator from '../middleware/user.validator.js';

const router = express.Router();

router.route('/').get(UserController.getAll);

router.get('/active', UserController.getActive);
router.get('/by-email', UserController.getByEmail);
router.put('/profile', UserController.updateProfile);

router
  .route('/:id')
  .get(UserValidator.validateId, UserController.getById)
  .put(UserValidator.validateId, UserValidator.validateUpdate, UserController.update)
  .delete(UserValidator.validateId, UserController.delete);

router.patch('/:id/deactivate', UserValidator.validateId, UserController.deactivate);

export default router;
