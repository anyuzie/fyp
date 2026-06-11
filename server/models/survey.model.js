// models/survey.model.js
import pool from '../config/postgres.js';

class SurveyModel {
  // 1. Admin listing: can retrieve all surveys regardless of status
  async findAll(filters = {}) {
    const { status, type, created_by, excludeDrafts = false } = filters;

    let query = `
      SELECT
        s.form_id,
        s.share_token,
        s.title,
        s.description,
        s.status,
        s.min_responses,
        s.created_at,
        s.created_by,
        s.survey_type,
        s.tags,
        s.metadata,
        s.is_starred,
        COALESCE(r.recipients_info, '[]'::json) AS recipients,
        COALESCE(rc.response_count, 0) AS response_count
      FROM surveys s
      LEFT JOIN (
        SELECT
          sr.survey_id,
          json_agg(json_build_object(
            'school_id', sc.school_id,
            'school_name', sc.school_name,
            'logo_url', sc.logo_url
          ) ORDER BY sc.school_name) AS recipients_info
        FROM survey_recipients sr
        JOIN schools sc ON sc.school_id = sr.school_id
        GROUP BY sr.survey_id
      ) r ON r.survey_id = s.form_id
      LEFT JOIN (
        SELECT form_id, COUNT(*) AS response_count
        FROM survey_responses
        GROUP BY form_id
      ) rc ON rc.form_id = s.form_id
      WHERE 1 = 1
    `;

    const values = [];
    let paramIndex = 1;

    if (status) {
      query += ` AND s.status = $${paramIndex}`;
      values.push(status);
      paramIndex++;
    }

    if (type) {
      query += ` AND s.survey_type = $${paramIndex}`;
      values.push(type);
      paramIndex++;
    }

    if (created_by) {
      query += ` AND s.created_by = $${paramIndex}`;
      values.push(created_by);
      paramIndex++;
    }

    if (excludeDrafts) {
      query += ` AND s.status != 'draft'`;
    }

    query += ` ORDER BY s.created_at DESC`;

    const { rows } = await pool.query(query, values);
    return rows;
  }

  // 2. Get by form ID
  async findById(surveyId, userId = null, isAdmin = false) {
    let query = `
      SELECT s.*,
            COALESCE(r.recipient_details, '[]') AS recipients,
            u_sc.school_details AS taker_school
      FROM surveys s
      LEFT JOIN (
        SELECT sr.survey_id, 
               json_agg(json_build_object(
                 'school_id', sc.school_id,
                 'school_name', sc.school_name,
                 'logo_url', sc.logo_url
               )) AS recipient_details
        FROM survey_recipients sr
        JOIN schools sc ON sr.school_id = sc.school_id
        GROUP BY sr.survey_id
      ) r ON s.form_id = r.survey_id
      LEFT JOIN (
        SELECT u.user_id, 
               json_build_object(
                 'school_id', sc.school_id,
                 'school_name', sc.school_name,
                 'logo_url', sc.logo_url
               ) AS school_details
        FROM users u
        JOIN schools sc ON u.school_id = sc.school_id
      ) u_sc ON u_sc.user_id = $2
      WHERE s.form_id = $1
    `;

    const values = [surveyId, userId];

    if (!isAdmin) {
      if (userId) {
        query += ` AND (s.status != 'draft' OR s.created_by = $2)`;
      } else {
        query += ` AND s.status != 'draft'`;
      }
    }

    query += ` LIMIT 1`;

    const { rows } = await pool.query(query, values);
    return rows[0];
  }

  // 3. Find by token only. Business logic is handled in controller.
  // 3. Find by token only. Business logic is handled in controller.
  async findByToken(shareToken) {
    const query = `
      SELECT
        s.*,
        COALESCE(r.recipient_list, '[]'::json) AS recipients,
        COALESCE(rc.response_count, 0) AS response_count
      FROM surveys s
      LEFT JOIN (
        SELECT
          survey_id,
          json_agg(school_id) AS recipient_list
        FROM survey_recipients
        GROUP BY survey_id
      ) r ON s.form_id = r.survey_id
      LEFT JOIN (
        SELECT form_id, COUNT(*) AS response_count
        FROM survey_responses
        GROUP BY form_id
      ) rc ON rc.form_id = s.form_id
      WHERE s.share_token = $1
      LIMIT 1
    `;

    const { rows } = await pool.query(query, [shareToken]);
    return rows[0];
  }

  // Helper for token-access logic
  async getUserSchoolIds(userId) {
    const query = `
      SELECT (child->>'school')::int AS school_id
      FROM users,
      LATERAL jsonb_array_elements(child_details) AS child
      WHERE user_id = $1
    `;

    const { rows } = await pool.query(query, [userId]);
    return rows.map((row) => row.school_id).filter(Boolean);
  }

  // 4. Create - share_token comes from DB default
  async create(data) {
    const {
      title,
      description,
      metadata,
      schema_json,
      source_template_id,
      created_by,
      status,
      survey_type,
      minResponse,
      recipients,
      tags,
    } = data;

    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const insertSurveyQuery = `
        INSERT INTO surveys (
          title,
          description,
          metadata,
          schema_json,
          source_template_id,
          created_by,
          status,
          survey_type,
          min_responses,
          tags
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
      `;

      const surveyValues = [
        title,
        description || null,
        metadata || {},
        schema_json || {},
        source_template_id || null,
        created_by,
        status || 'draft',
        survey_type || 'AUTHENTICATED',
        minResponse || 0,
        tags || [],
      ];

      const { rows: surveyRows } = await client.query(insertSurveyQuery, surveyValues);
      const newSurvey = surveyRows[0];

      if (Array.isArray(recipients) && recipients.length > 0) {
        const placeholders = [];
        const values = [];

        recipients.forEach((schoolId, index) => {
          const base = index * 2;
          placeholders.push(`($${base + 1}, $${base + 2})`);
          values.push(newSurvey.form_id, schoolId);
        });

        const insertRecipientsQuery = `
          INSERT INTO survey_recipients (survey_id, school_id)
          VALUES ${placeholders.join(', ')}
        `;

        await client.query(insertRecipientsQuery, values);
      }

      await client.query('COMMIT');
      return { ...newSurvey, recipients: recipients || [] };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // 5. Update
  async update(id, data) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const fields = [];
      const values = [];
      let idx = 1;

      if (data.minResponse !== undefined) {
        data.min_responses = data.minResponse;
        delete data.minResponse;
      }

      const recipients = Array.isArray(data.recipients) ? data.recipients : undefined;
      delete data.recipients;

      delete data.form_id;
      delete data.share_token;
      delete data.created_by;
      delete data.created_at;

      for (const [key, value] of Object.entries(data)) {
        if (value !== undefined) {
          fields.push(`${key} = $${idx}`);
          values.push(value);
          idx++;
        }
      }

      let updatedSurvey = null;

      if (fields.length > 0) {
        values.push(id);
        const idParamIndex = idx;

        const query = `
          UPDATE surveys
          SET ${fields.join(', ')}
          WHERE form_id = $${idParamIndex}
          RETURNING *
        `;

        const { rows } = await client.query(query, values);
        updatedSurvey = rows[0];
      } else {
        const { rows } = await client.query('SELECT * FROM surveys WHERE form_id = $1', [id]);
        updatedSurvey = rows[0] || null;
      }

      if (!updatedSurvey) {
        await client.query('ROLLBACK');
        return null;
      }

      if (recipients !== undefined) {
        await client.query('DELETE FROM survey_recipients WHERE survey_id = $1', [id]);

        if (recipients.length > 0) {
          const placeholders = [];
          const recipientValues = [];

          recipients.forEach((schoolId, index) => {
            const base = index * 2;
            placeholders.push(`($${base + 1}, $${base + 2})`);
            recipientValues.push(id, schoolId);
          });

          await client.query(
            `
            INSERT INTO survey_recipients (survey_id, school_id)
            VALUES ${placeholders.join(', ')}
            `,
            recipientValues,
          );
        }
      }

      await client.query('COMMIT');
      return updatedSurvey;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // 6. Delete
  async delete(id) {
    const query = 'DELETE FROM surveys WHERE form_id = $1 RETURNING *';
    const values = [id];

    const { rowCount } = await pool.query(query, values);
    return rowCount > 0;
  }

  // 7. Check and Promote Status (Open -> Ready)
  async checkAndPromoteStatus(surveyId) {
    const query = `
      UPDATE surveys
      SET status = 'ready'
      WHERE form_id = $1
        AND status = 'open'
        AND (
          SELECT COUNT(*)
          FROM survey_responses
          WHERE form_id = $1
        ) >= min_responses
      RETURNING *;
    `;

    const { rows } = await pool.query(query, [surveyId]);
    return rows[0] || null;
  }

  // Keep unchanged
  async getSurveyByParentId(parentId) {
    const query = `
      WITH user_schools AS (
        SELECT (child->>'school')::int AS school_id
        FROM users,
        LATERAL jsonb_array_elements(
          CASE
            WHEN jsonb_typeof(child_details) = 'array' THEN child_details
            ELSE '[]'::jsonb
          END
        ) AS child
        WHERE user_id = $1
      )

      SELECT DISTINCT
             s.form_id,
             s.share_token,
             s.title,
             s.description,
             s.status,
             s.created_at,
             s.survey_type,
             COALESCE(sc.logo_url, r_logo.logo_url) AS school_logo,
        EXISTS (
          SELECT 1 FROM survey_responses sr
          WHERE sr.form_id = s.form_id AND sr.user_id = $1
        ) AS has_responded
      FROM surveys s
      LEFT JOIN survey_recipients r ON s.form_id = r.survey_id
      LEFT JOIN schools sc
        ON r.school_id = sc.school_id
       AND r.school_id IN (SELECT school_id FROM user_schools)
      LEFT JOIN (
        SELECT sr.survey_id, MIN(sch.logo_url) as logo_url
        FROM survey_recipients sr
        JOIN schools sch ON sr.school_id = sch.school_id
        GROUP BY sr.survey_id
      ) r_logo ON s.form_id = r_logo.survey_id
      WHERE s.status IN ('open', 'ready')
        AND (
          s.survey_type = 'PUBLIC'
          OR r.school_id IN (SELECT school_id FROM user_schools)
        )
      ORDER BY s.created_at DESC;
    `;

    const { rows } = await pool.query(query, [parentId]);
    return rows;
  }

  // 8. Pinned Surveys
  async setStarredSurvey(surveyId) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('UPDATE surveys SET is_starred = FALSE');
      await client.query('UPDATE surveys SET is_starred = TRUE WHERE form_id = $1', [surveyId]);
      await client.query('COMMIT');
      return true;
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  async unpinSurvey(surveyId) {
    const query = `UPDATE surveys SET is_starred = FALSE WHERE form_id = $1 RETURNING *`;
    const { rows } = await pool.query(query, [surveyId]);
    return rows[0] || null;
  }

  async getStarredSurvey() {
    const query = `
      SELECT *
      FROM surveys
      WHERE is_starred = TRUE AND survey_type = 'PUBLIC'
      ORDER BY form_id DESC
      LIMIT 1
    `;
    const { rows } = await pool.query(query);
    return rows[0] || null;
  }
}

export default new SurveyModel();
