// controllers/notifications.controller.js
import NotificationModel from '../models/notification.model.js';

class NotificationsController {
  // GET /notifications
  getAll = async (req, res) => {
    try {
      const userId = req.user.user_id;
      const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
      const offset = parseInt(req.query.offset, 10) || 0;

      const notifications = await NotificationModel.findByUserId(userId, { limit, offset });
      res.status(200).json(notifications);
    } catch (error) {
      console.error('getAll notifications error:', error);
      res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  };

  // GET /notifications/unread-count
  getUnreadCount = async (req, res) => {
    try {
      const count = await NotificationModel.getUnreadCount(req.user.user_id);
      res.status(200).json({ count });
    } catch (error) {
      console.error('getUnreadCount error:', error);
      res.status(500).json({ error: 'Failed to fetch unread count' });
    }
  };

  // PATCH /notifications/mark-all-read
  markAllRead = async (req, res) => {
    try {
      const updated = await NotificationModel.markAllRead(req.user.user_id);
      res.status(200).json({ updated });
    } catch (error) {
      console.error('markAllRead error:', error);
      res.status(500).json({ error: 'Failed to mark all notifications as read' });
    }
  };

  // PATCH /notifications/:id/read
  markRead = async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid notification id' });
      }

      const notification = await NotificationModel.markRead(id, req.user.user_id);
      if (!notification) return res.status(404).json({ error: 'Notification not found' });
      res.status(200).json(notification);
    } catch (error) {
      console.error('markRead error:', error);
      res.status(500).json({ error: 'Failed to mark notification as read' });
    }
  };
}

export default new NotificationsController();
