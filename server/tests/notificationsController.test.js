// tests/notificationsController.test.js
import NotificationsController from '../controllers/notifications.controller.js';
import NotificationModel from '../models/notification.model.js';

jest.mock('../models/notification.model.js', () => ({
  findByUserId: jest.fn(),
  getUnreadCount: jest.fn(),
  markRead: jest.fn(),
  markAllRead: jest.fn(),
}));

const NOTIF = {
  notification_id: 1,
  user_id: 10,
  type: 'survey_ready',
  title: 'Survey "Test Survey" has reached its response target',
  payload: { surveyId: 3, surveyTitle: 'Test Survey' },
  is_read: false,
  created_at: '2026-03-22T10:00:00.000Z',
  read_at: null,
};

const NOTIF_READ = { ...NOTIF, is_read: true, read_at: '2026-03-22T10:05:00.000Z' };

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockReq = (overrides = {}) => ({
  params: {},
  query: {},
  body: {},
  user: { user_id: 10, role: 'admin' },
  ...overrides,
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

describe('getAll', () => {
  it('returns 200 with a list of notifications', async () => {
    NotificationModel.findByUserId.mockResolvedValue([NOTIF]);

    const req = mockReq();
    const res = mockRes();

    await NotificationsController.getAll(req, res);

    expect(NotificationModel.findByUserId).toHaveBeenCalledWith(10, { limit: 20, offset: 0 });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([NOTIF]);
  });

  it('applies limit and offset from query params', async () => {
    NotificationModel.findByUserId.mockResolvedValue([NOTIF]);

    const req = mockReq({ query: { limit: '5', offset: '10' } });
    const res = mockRes();

    await NotificationsController.getAll(req, res);

    expect(NotificationModel.findByUserId).toHaveBeenCalledWith(10, { limit: 5, offset: 10 });
  });

  it('caps limit at 100', async () => {
    NotificationModel.findByUserId.mockResolvedValue([]);

    const req = mockReq({ query: { limit: '999' } });
    const res = mockRes();

    await NotificationsController.getAll(req, res);

    expect(NotificationModel.findByUserId).toHaveBeenCalledWith(10, { limit: 100, offset: 0 });
  });

  it('returns 200 with an empty array when there are no notifications', async () => {
    NotificationModel.findByUserId.mockResolvedValue([]);

    const req = mockReq();
    const res = mockRes();

    await NotificationsController.getAll(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([]);
  });

  it('returns 500 on a model error', async () => {
    NotificationModel.findByUserId.mockRejectedValue(new Error('DB fail'));

    const req = mockReq();
    const res = mockRes();

    await NotificationsController.getAll(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch notifications' });
  });
});

describe('getUnreadCount', () => {
  it('returns 200 with the unread count', async () => {
    NotificationModel.getUnreadCount.mockResolvedValue(3);

    const req = mockReq();
    const res = mockRes();

    await NotificationsController.getUnreadCount(req, res);

    expect(NotificationModel.getUnreadCount).toHaveBeenCalledWith(10);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ count: 3 });
  });

  it('returns 200 with count 0 when all are read', async () => {
    NotificationModel.getUnreadCount.mockResolvedValue(0);

    const req = mockReq();
    const res = mockRes();

    await NotificationsController.getUnreadCount(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ count: 0 });
  });

  it('returns 500 on a model error', async () => {
    NotificationModel.getUnreadCount.mockRejectedValue(new Error('DB fail'));

    const req = mockReq();
    const res = mockRes();

    await NotificationsController.getUnreadCount(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch unread count' });
  });
});

describe('markRead', () => {
  it('returns 200 with the updated notification', async () => {
    NotificationModel.markRead.mockResolvedValue(NOTIF_READ);

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await NotificationsController.markRead(req, res);

    expect(NotificationModel.markRead).toHaveBeenCalledWith(1, 10);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(NOTIF_READ);
  });

  it('returns 404 when the notification does not exist or belongs to another user', async () => {
    NotificationModel.markRead.mockResolvedValue(null);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await NotificationsController.markRead(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: 'Notification not found' });
  });

  it('returns 400 for a non-numeric id', async () => {
    const req = mockReq({ params: { id: 'abc' } });
    const res = mockRes();

    await NotificationsController.markRead(req, res);

    expect(NotificationModel.markRead).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid notification id' });
  });

  it('returns 400 for id = 0', async () => {
    const req = mockReq({ params: { id: '0' } });
    const res = mockRes();

    await NotificationsController.markRead(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 for a negative id', async () => {
    const req = mockReq({ params: { id: '-5' } });
    const res = mockRes();

    await NotificationsController.markRead(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 500 on a model error', async () => {
    NotificationModel.markRead.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await NotificationsController.markRead(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to mark notification as read' });
  });
});

describe('markAllRead', () => {
  it('returns 200 with the count of updated notifications', async () => {
    NotificationModel.markAllRead.mockResolvedValue(3);

    const req = mockReq();
    const res = mockRes();

    await NotificationsController.markAllRead(req, res);

    expect(NotificationModel.markAllRead).toHaveBeenCalledWith(10);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ updated: 3 });
  });

  it('returns 200 with updated = 0 when nothing was unread', async () => {
    NotificationModel.markAllRead.mockResolvedValue(0);

    const req = mockReq();
    const res = mockRes();

    await NotificationsController.markAllRead(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ updated: 0 });
  });

  it('returns 500 on a model error', async () => {
    NotificationModel.markAllRead.mockRejectedValue(new Error('DB fail'));

    const req = mockReq();
    const res = mockRes();

    await NotificationsController.markAllRead(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to mark all notifications as read' });
  });
});
