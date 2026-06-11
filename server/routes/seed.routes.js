// routes/seed.routes.js
import express from 'express';
import seedController from '../controllers/seed.controller.js';

const router = express.Router();

// POST /api/seed/csv — admin-only; auth enforced at the router level in index.js
router.post('/csv', seedController.seedCsv);

export default router;
