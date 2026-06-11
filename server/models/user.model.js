import pool from '../config/postgres.js';

class UserModel {
  async findAll() {
    const { rows } = await pool.query(`
      SELECT 
        u.*,
        (
          SELECT ARRAY_AGG(DISTINCT child->>'school')
          FROM jsonb_array_elements(
            CASE
              WHEN jsonb_typeof(u.child_details) = 'array' THEN u.child_details
              ELSE '[]'::jsonb
            END
          ) AS child
          WHERE u.child_details IS NOT NULL
        ) AS distinct_schools
      FROM users u
      ORDER BY u.user_id ASC
    `);
    return rows;
  }

  async findActive() {
    const { rows } = await pool.query('SELECT * FROM users WHERE is_active = TRUE');
    return rows;
  }

  async findById(id) {
    const { rows } = await pool.query(`SELECT * FROM users WHERE user_id = $1`, [id]);
    return rows[0] ?? null;
  }

  async findByEmail(email) {
    const { rows } = await pool.query(
      `SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [email],
    );
    return rows[0] ?? null;
  }

  async findByCognitoSub(cognitoSub) {
    const { rows } = await pool.query(`SELECT * FROM users WHERE cognito_sub = $1 LIMIT 1`, [
      cognitoSub,
    ]);
    return rows[0] ?? null;
  }

  async createFromOnboarding(data) {
    const {
      cognito_sub,
      email,
      phone_number,
      first_name,
      last_name,
      full_name,
      role,
      is_active,
      number_child,
      child_details,
      school_id,
      user_flags,
    } = data;

    const { rows } = await pool.query(
      `
      INSERT INTO users (
        cognito_sub,
        email,
        phone_number,
        first_name,
        last_name,
        full_name,
        role,
        is_active,
        number_child,
        child_details,
        school_id,
        user_flags,
        last_login
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12::jsonb, CURRENT_TIMESTAMP)
      RETURNING *
      `,
      [
        cognito_sub,
        email,
        phone_number,
        first_name,
        last_name,
        full_name,
        role,
        is_active,
        number_child,
        JSON.stringify(child_details ?? []),
        school_id,
        JSON.stringify(user_flags ?? { onboarding_completed: false }),
      ],
    );

    return rows[0];
  }

  async update(id, data) {
    const fields = [];
    const values = [];
    let placeholderIndex = 1;

    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) continue;

      if (key === 'user_flags') {
        fields.push(`${key} = $${placeholderIndex}::jsonb`);
        values.push(value === null ? JSON.stringify({}) : JSON.stringify(value));
        placeholderIndex++;
        continue;
      }

      if (key === 'child_details') {
        fields.push(`${key} = $${placeholderIndex}::jsonb`);
        values.push(value === null ? JSON.stringify([]) : JSON.stringify(value));
        placeholderIndex++;
        continue;
      }

      fields.push(`${key} = $${placeholderIndex}`);
      values.push(value);
      placeholderIndex++;
    }

    if (fields.length === 0) return null;

    fields.push(`last_login = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE users
      SET ${fields.join(', ')}
      WHERE user_id = $${placeholderIndex}
      RETURNING *
    `;

    const { rows } = await pool.query(query, values);
    return rows[0] ?? null;
  }

  async delete(id) {
    const { rowCount } = await pool.query('DELETE FROM users WHERE user_id = $1', [id]);
    return rowCount > 0;
  }

  async deactivate(id) {
    const { rows } = await pool.query(
      `
      UPDATE users
      SET is_active = FALSE
      WHERE user_id = $1
      RETURNING *
      `,
      [id],
    );

    return rows[0] ?? null;
  }
}

export default new UserModel();
