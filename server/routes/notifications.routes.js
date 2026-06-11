// routes/notifications.routes.js
import express from 'express';
import NotificationsController from '../controllers/notifications.controller.js';
import {
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
} from '../middleware/auth.middleware.js';

const router = express.Router();

router.get(
  '/',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  NotificationsController.getAll,
);

router.get(
  '/unread-count',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  NotificationsController.getUnreadCount,
);

// must be declared before /:id/read to avoid route conflict
router.patch(
  '/mark-all-read',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  NotificationsController.markAllRead,
);

router.patch(
  '/:id/read',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  NotificationsController.markRead,
);

export default router;
