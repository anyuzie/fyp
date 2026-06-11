import express from 'express';
import pool from '../config/postgres.js';
import { authenticateCognito, attachAppUser } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/', authenticateCognito, attachAppUser, async (req, res) => {
  const client = await pool.connect();

  try {
    const body = req.body || {};

    const firstName = body.first_name ?? req.auth.firstName ?? null;
    const lastName = body.last_name ?? req.auth.lastName ?? null;
    const fullName =
      body.full_name ??
      req.auth.fullName ??
      ([firstName, lastName].filter(Boolean).join(' ') || null);

    const role = req.auth.cognitoRole;
    if (!role) {
      return res.status(403).json({ error: 'No valid Cognito role found for this user' });
    }

    await client.query('BEGIN');

    let result;
    if (req.user) {
      // 1. UPDATE existing record
      result = await client.query(
        `UPDATE users
          SET
            first_name = $1,
            last_name = $2,
            full_name = $3,
            role = $4,
            phone_number = $5,
            school_id = $6,
            number_child = $7,
            child_details = $8::jsonb,
            user_flags = jsonb_set(COALESCE(user_flags, '{}'::jsonb), '{onboarding_completed}', 'true'),
            last_login = CURRENT_TIMESTAMP
          WHERE user_id = $9
         RETURNING *`,
        [
          firstName,
          lastName,
          fullName,
          role,
          body.phone_number ?? req.user.phone_number ?? null,
          body.school_id ?? req.user.school_id ?? null,
          body.number_child ?? req.user.number_child ?? 0,
          JSON.stringify(
            Array.isArray(body.child_details) ? body.child_details : req.user.child_details || [],
          ),
          req.user.user_id,
        ],
      );
    } else {
      // 2. INSERT new record
      result = await client.query(
        `INSERT INTO users (
          cognito_sub,
          email,
          phone_number,
          first_name,
          last_name,
          full_name,
          role,
          is_active,
          school_id,
          number_child,
          child_details,
          user_flags,
          last_login
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, $7, TRUE, $8, $9, $10::jsonb, '{"onboarding_completed": true}'::jsonb, CURRENT_TIMESTAMP
        )
        RETURNING *`,
        [
          req.auth.sub,
          req.auth.email,
          body.phone_number ?? null,
          firstName,
          lastName,
          fullName,
          role,
          body.school_id ?? null,
          body.number_child ?? 0,
          JSON.stringify(Array.isArray(body.child_details) ? body.child_details : []),
        ],
      );
    }

    await client.query('COMMIT');

    return res.status(req.user ? 200 : 201).json({
      message: 'Onboarding completed',
      user: result.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[ONBOARDING] Failed:', err.message);
    return res.status(500).json({ error: 'Failed to complete onboarding' });
  } finally {
    client.release();
  }
});

export default router;
