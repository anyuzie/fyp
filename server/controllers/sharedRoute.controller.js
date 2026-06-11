// controllers/sharedRoute.controller.js
import sharedRouteModel from '../models/sharedRoute.model.js';

class SharedRouteController {
  async createRoute(req, res) {
    try {
      const { distanceKm, emissionsG, primaryMode } = req.body;

      if (distanceKm === undefined || emissionsG === undefined || !primaryMode) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Rename primaryMode to mode to match our DB column logic
      const newRoute = await sharedRouteModel.create({
        distanceKm,
        emissionsG,
        mode: primaryMode,
      });

      res.status(201).json(newRoute);
    } catch (error) {
      console.error('Error creating shared route:', error);
      res.status(500).json({ error: 'Failed to create shared route' });
    }
  }

  async getRoutes(req, res) {
    try {
      const routes = await sharedRouteModel.findAll();
      res.status(200).json(routes);
    } catch (error) {
      console.error('Error fetching shared routes:', error);
      res.status(500).json({ error: 'Failed to fetch shared routes' });
    }
  }
}

export default new SharedRouteController();
