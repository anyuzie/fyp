import pool from '../config/postgres.js';

class OptInModel {
  // Create a new opt-in record
  async create(data) {
    const { surveyId, responseId, name, email } = data;
    const query = `
            INSERT INTO survey_opt_ins (survey_id, response_id, name, email)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;
    const values = [surveyId || null, responseId || null, name, email];
    const { rows } = await pool.query(query, values);
    return rows[0];
  }

  // Get all opt-ins (for admin view)
  async findAll() {
    const query = 'SELECT * FROM survey_opt_ins ORDER BY created_at DESC';
    const { rows } = await pool.query(query);
    return rows;
  }
}

export default new OptInModel();
