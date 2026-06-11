// models/notification.model.js
import pool from '../config/postgres.js';

class NotificationModel {
  // 1. Create a single notification for a user
  async create(userId, type, title, payload = {}) {
    const { rows } = await pool.query(
      `INSERT INTO notifications (user_id, type, title, payload)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, type, title, payload],
    );
    return rows[0];
  }

  // 2. Get all notifications for a user (newest first, paginated)
  async findByUserId(userId, { limit = 20, offset = 0 } = {}) {
    const { rows } = await pool.query(
      `SELECT *
       FROM notifications
       WHERE user_id = $1
         AND created_at > NOW() - INTERVAL '3 months'
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset],
    );
    return rows;
  }

  // 3. Get unread count for a user
  async getUnreadCount(userId) {
    const { rows } = await pool.query(
      `SELECT COUNT(*) AS count
       FROM notifications
       WHERE user_id = $1
         AND is_read = FALSE
         AND created_at > NOW() - INTERVAL '3 months'`,
      [userId],
    );
    return parseInt(rows[0].count, 10);
  }

  // 4. Mark a single notification as read (scoped to user to prevent tampering)
  async markRead(notificationId, userId) {
    const { rows } = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE, read_at = NOW()
       WHERE notification_id = $1 AND user_id = $2
       RETURNING *`,
      [notificationId, userId],
    );
    return rows[0] ?? null;
  }

  // 5. Mark all unread notifications as read for a user
  async markAllRead(userId) {
    const { rowCount } = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE, read_at = NOW()
       WHERE user_id = $1 AND is_read = FALSE`,
      [userId],
    );
    return rowCount;
  }

  // 6. Push a notification to all active admins
  async pushToAdmins(type, title, payload = {}) {
    const { rows: admins } = await pool.query(
      `SELECT user_id FROM users WHERE role = 'admin' AND is_active = TRUE`,
    );
    if (!admins.length) return [];
    return Promise.all(admins.map((a) => this.create(a.user_id, type, title, payload)));
  }
}

export default new NotificationModel();
