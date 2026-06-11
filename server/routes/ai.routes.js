import express from 'express';
import * as aiController from '../controllers/ai.controller.js';
import {
  authenticateCognito,
  attachAppUser,
  requireOnboardedUser,
} from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticateCognito, attachAppUser, requireOnboardedUser);

// POST /api/ai/suggestions  — returns 3 AI-generated pivot configs
router.post('/suggestions', aiController.getSuggestions);

// POST /api/ai/prompt  — returns 1 pivot config from a natural language prompt
router.post('/prompt', aiController.getConfigFromPrompt);

export default router;
