import express from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import {
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
} from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticateCognito, attachAppUser, requireOnboardedUser);

// 1. Root Routes
router.route('/').get(dashboardController.getDashboards).post(dashboardController.upsertDashboard);

// 2. Specific ID Routes
router
  .route('/:id')
  .get(dashboardController.getDashboardById)
  .delete(dashboardController.deleteDashboard);

export default router;
