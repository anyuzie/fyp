// models/sharedRoute.model.js
import pool from '../config/postgres.js';

class SharedRouteModel {
  async create(data) {
    const { distanceKm, emissionsG, mode } = data;
    const query = `
      INSERT INTO shared_routes (distance_km, emissions_g, mode)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const values = [distanceKm, emissionsG, mode];
    const { rows } = await pool.query(query, values);
    return rows[0];
  }

  async findAll() {
    const query = `
      SELECT id, distance_km, emissions_g, mode, created_at
      FROM shared_routes
      ORDER BY created_at DESC
    `;
    const { rows } = await pool.query(query);
    return rows;
  }
}

export default new SharedRouteModel();
