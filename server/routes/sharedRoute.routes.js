// routes/sharedRoute.routes.js
import express from 'express';
import sharedRouteController from '../controllers/sharedRoute.controller.js';

const router = express.Router();

router.post('/', sharedRouteController.createRoute);
router.get('/', sharedRouteController.getRoutes);

export default router;
