// routes/index.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import userRoutes from './user.routes.js';
import schoolRoutes from './school.routes.js';
import surveyRoutes from './survey.routes.js';
import responsesRoutes from './responses.routes.js';
import surveyTemplateRoutes from './surveyTemplate.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import optInRoutes from './optIn.routes.js';
import authRoutes from './auth.routes.js';
import onboardingRoutes from './onboarding.routes.js';
import sharedRouteRoutes from './sharedRoute.routes.js';
import {
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
} from '../middleware/auth.middleware.js';
import aiRoutes from './ai.routes.js';
import notificationsRoutes from './notifications.routes.js';
import seedRoutes from './seed.routes.js';

const apiRouter = express.Router();

apiRouter.use(cors());
apiRouter.use(express.json({ limit: '50mb' }));

// Public-ish authenticated bootstrap routes
apiRouter.use('/auth', authRoutes);
apiRouter.use('/onboarding', onboardingRoutes);
apiRouter.use('/schools', schoolRoutes);
apiRouter.use('/surveys', surveyRoutes);
apiRouter.use('/responses', responsesRoutes);
apiRouter.use('/shared-routes', sharedRouteRoutes);

// Fully protected app routes
apiRouter.use('/users', authenticateCognito, attachAppUser, requireOnboardedUser, userRoutes);
// apiRouter.use(
//   '/responses',
//   authenticateCognito,
//   attachAppUser,
//   requireOnboardedUser,
//   responsesRoutes,
// );
apiRouter.use(
  '/templates',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  surveyTemplateRoutes,
);
apiRouter.use(
  '/dashboards',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  dashboardRoutes,
);
apiRouter.use(
  '/sustainability',
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
  optInRoutes,
);

apiRouter.use('/ai', aiRoutes);
apiRouter.use('/notifications', notificationsRoutes);

apiRouter.use('/seed', authenticateCognito, attachAppUser, requireOnboardedUser, seedRoutes);

export default apiRouter;
