// models/responses.model.js
import pool from '../config/postgres.js';

class SurveyResponseModel {
  // 1. Create
  async create(data) {
    const { form_id, responses, user_id } = data;
    const query = `
      INSERT INTO survey_responses (form_id, responses, user_id)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const values = [form_id, responses, user_id || null];
    const { rows } = await pool.query(query, values);
    return rows[0];
  }

  async findByFormId(formId) {
    const query = `
      SELECT 
        sr.response_id,
        sr.form_id,
        sr.responses,
        sr.user_id,
        sr.created_at,
        u.role as role,
        u.first_name,
        u.last_name,
        u.full_name
      FROM survey_responses sr
      LEFT JOIN users u ON sr.user_id = u.user_id
      WHERE sr.form_id = $1
      ORDER BY sr.created_at DESC
    `;

    const { rows } = await pool.query(query, [parseInt(formId, 10)]);
    return rows;
  }

  // Find a specific response by ID and join user data
  async findById(id) {
    const query = `
      SELECT 
          sr.*, 
          u.user_id as user_id, 
          u.role,
          u.first_name,
          u.last_name,
          s.title,
          s.schema_json
      FROM survey_responses sr
      LEFT JOIN users u ON sr.user_id = u.user_id
      JOIN surveys s ON sr.form_id = s.form_id
      WHERE sr.response_id = $1
    `;

    const { rows } = await pool.query(query, [id]);
    return rows[0];
  }

  // Delete a response
  async delete(id) {
    const query = 'DELETE FROM survey_responses WHERE response_id = $1 RETURNING *';
    const { rowCount } = await pool.query(query, [id]);
    return rowCount > 0;
  }

  // Delete responses by FormId
  async deleteByFormId(formId) {
    const query = 'DELETE FROM survey_responses WHERE form_id = $1 RETURNING *';
    const { rowCount } = await pool.query(query, [formId]);
    return rowCount > 0;
  }

  // Delete multiple responses by IDs
  async deleteByIds(ids) {
    const placeholders = ids.map((_, i) => `$${i + 1}`).join(', ');
    const query = `DELETE FROM survey_responses WHERE response_id IN (${placeholders})`;
    const { rowCount } = await pool.query(query, ids);
    return rowCount;
  }
}

export default new SurveyResponseModel();
