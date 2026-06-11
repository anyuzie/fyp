// tests/dashboard.controller.test.js
import {
  getDashboards,
  getDashboardById,
  upsertDashboard,
  deleteDashboard,
} from '../controllers/dashboard.controller.js';
import pool from '../config/postgres.js';

jest.mock('../config/postgres.js', () => ({
  query: jest.fn(),
}));

// ─────────────────────────────────────────────
// Fixtures — shapes match actual DB schema
// ─────────────────────────────────────────────

const DASHBOARD = {
  dashboard_id: 1,
  owner_id: 1,
  name: 'Sustainability Overview',
  description: 'Key metrics for the green programme',
  config: {
    layoutType: 'grid',
    widgets: [{ type: 'bar_chart', title: 'Responses by School' }],
    description: '',
  },
  created_at: '2026-03-01T10:00:00.000Z',
};

const DASHBOARD_2 = {
  ...DASHBOARD,
  dashboard_id: 2,
  name: 'Parent Engagement',
};

const USER_ROW = { user_id: 1 };

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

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
  ...overrides,
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

// ─────────────────────────────────────────────
// getDashboards
// ─────────────────────────────────────────────
describe('getDashboards', () => {
  it('returns 400 when no identifier is provided', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getDashboards(req, res);

    expect(pool.query).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'owner_id, sub, or email is required' });
  });

  it('returns 200 with dashboards when owner_id is provided', async () => {
    pool.query.mockResolvedValueOnce({ rows: [DASHBOARD, DASHBOARD_2] });

    const req = mockReq({ query: { owner_id: '1' } });
    const res = mockRes();

    await getDashboards(req, res);

    expect(pool.query).toHaveBeenCalledWith(expect.stringContaining('WHERE owner_id = $1'), ['1']);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([DASHBOARD, DASHBOARD_2]);
  });

  describe('lookup by email', () => {
    it('returns 200 with dashboards when email resolves to a user', async () => {
      pool.query
        .mockResolvedValueOnce({ rows: [USER_ROW] }) // user lookup
        .mockResolvedValueOnce({ rows: [DASHBOARD] }); // dashboard fetch

      const req = mockReq({ query: { email: 'jane.doe@example.com' } });
      const res = mockRes();

      await getDashboards(req, res);

      expect(pool.query).toHaveBeenNthCalledWith(1, 'SELECT user_id FROM users WHERE email = $1', [
        'jane.doe@example.com',
      ]);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith([DASHBOARD]);
    });

    it('returns 200 with empty array when email does not match any user', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const req = mockReq({ query: { email: 'ghost@example.com' } });
      const res = mockRes();

      await getDashboards(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith([]);
    });
  });

  describe('lookup by sub', () => {
    it('returns 200 with dashboards when sub resolves to a user', async () => {
      pool.query
        .mockResolvedValueOnce({ rows: [USER_ROW] })
        .mockResolvedValueOnce({ rows: [DASHBOARD] });

      const req = mockReq({ query: { sub: 'abc-123-cognito' } });
      const res = mockRes();

      await getDashboards(req, res);

      expect(pool.query).toHaveBeenNthCalledWith(
        1,
        'SELECT user_id FROM users WHERE cognito_sub = $1 OR email = $1',
        ['abc-123-cognito'],
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith([DASHBOARD]);
    });

    it('returns 200 with empty array when sub does not match any user', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const req = mockReq({ query: { sub: 'unknown-sub' } });
      const res = mockRes();

      await getDashboards(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith([]);
    });
  });

  it('returns 500 on a DB error', async () => {
    pool.query.mockRejectedValueOnce(new Error('DB fail'));

    const req = mockReq({ query: { owner_id: '1' } });
    const res = mockRes();

    await getDashboards(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});

// ─────────────────────────────────────────────
// getDashboardById
// ─────────────────────────────────────────────
describe('getDashboardById', () => {
  it('returns 200 with the matching dashboard', async () => {
    pool.query.mockResolvedValueOnce({ rows: [DASHBOARD] });

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await getDashboardById(req, res);

    expect(pool.query).toHaveBeenCalledWith('SELECT * FROM dashboards WHERE dashboard_id = $1', [
      '1',
    ]);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(DASHBOARD);
  });

  it('returns 404 when the dashboard does not exist', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await getDashboardById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Dashboard not found.' });
  });

  it('returns 500 on a DB error', async () => {
    pool.query.mockRejectedValueOnce(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await getDashboardById(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});

// ─────────────────────────────────────────────
// upsertDashboard
// ─────────────────────────────────────────────
describe('upsertDashboard', () => {
  const BASE_BODY = {
    owner_id: 1,
    name: 'Sustainability Overview',
    config: DASHBOARD.config,
  };

  describe('validation', () => {
    it('returns 400 when name is missing', async () => {
      const req = mockReq({ body: { owner_id: 1 } });
      const res = mockRes();

      await upsertDashboard(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Missing required fields: name AND (owner_id OR sub OR email)',
      });
      expect(pool.query).not.toHaveBeenCalled();
    });

    it('returns 400 when no owner identifier is provided', async () => {
      const req = mockReq({ body: { name: 'My Dashboard' } });
      const res = mockRes();

      await upsertDashboard(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(pool.query).not.toHaveBeenCalled();
    });
  });

  describe('INSERT (no dashboard_id)', () => {
    it('inserts and returns 201 when owner_id is provided directly', async () => {
      pool.query.mockResolvedValueOnce({ rows: [DASHBOARD] });

      const req = mockReq({ body: BASE_BODY });
      const res = mockRes();

      await upsertDashboard(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO dashboards'),
        expect.arrayContaining([1, 'Sustainability Overview']),
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(DASHBOARD);
    });

    it('builds config from layoutType + widgets when config is not provided', async () => {
      pool.query.mockResolvedValueOnce({ rows: [DASHBOARD] });

      const req = mockReq({
        body: {
          owner_id: 1,
          name: 'My Dashboard',
          layoutType: 'grid',
          widgets: [{ type: 'bar_chart' }],
          description: 'Test desc',
        },
      });
      const res = mockRes();

      await upsertDashboard(req, res);

      const passedConfig = JSON.parse(pool.query.mock.calls[0][1][2]);
      expect(passedConfig).toEqual({
        layoutType: 'grid',
        widgets: [{ type: 'bar_chart' }],
        description: 'Test desc',
        surveyIds: [],
        questionIds: [],
      });
    });

    it('resolves owner_id via email lookup when email is provided', async () => {
      pool.query
        .mockResolvedValueOnce({ rows: [USER_ROW] }) // user lookup
        .mockResolvedValueOnce({ rows: [DASHBOARD] }); // insert

      const req = mockReq({
        body: { name: 'My Dashboard', email: 'jane.doe@example.com', config: DASHBOARD.config },
      });
      const res = mockRes();

      await upsertDashboard(req, res);

      expect(pool.query).toHaveBeenNthCalledWith(
        1,
        'SELECT user_id FROM users WHERE email = $1 OR cognito_sub = $1',
        ['jane.doe@example.com'],
      );
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('resolves owner_id via sub lookup when sub is provided', async () => {
      pool.query
        .mockResolvedValueOnce({ rows: [USER_ROW] })
        .mockResolvedValueOnce({ rows: [DASHBOARD] });

      const req = mockReq({
        body: { name: 'My Dashboard', sub: 'abc-123-cognito', config: DASHBOARD.config },
      });
      const res = mockRes();

      await upsertDashboard(req, res);

      expect(pool.query).toHaveBeenNthCalledWith(
        1,
        'SELECT user_id FROM users WHERE email = $1 OR cognito_sub = $1',
        ['abc-123-cognito'],
      );
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('returns 404 when email/sub does not match any user', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const req = mockReq({
        body: { name: 'My Dashboard', email: 'ghost@example.com', config: DASHBOARD.config },
      });
      const res = mockRes();

      await upsertDashboard(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'User not found' });
    });
  });

  describe('UPDATE (dashboard_id provided)', () => {
    it('updates and returns 201 when dashboard exists and owner matches', async () => {
      const updatedDashboard = { ...DASHBOARD, name: 'Renamed Dashboard' };
      pool.query.mockResolvedValueOnce({ rows: [updatedDashboard] });

      const req = mockReq({
        body: { ...BASE_BODY, dashboard_id: 1, name: 'Renamed Dashboard' },
      });
      const res = mockRes();

      await upsertDashboard(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE dashboards'),
        expect.arrayContaining(['Renamed Dashboard', 1, 1]),
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(updatedDashboard);
    });

    it('returns 404 when dashboard_id does not match or owner is wrong', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const req = mockReq({
        body: { ...BASE_BODY, dashboard_id: 999 },
      });
      const res = mockRes();

      await upsertDashboard(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Dashboard not found or unauthorized' });
    });

    it('falls through to INSERT when dashboard_id is NaN', async () => {
      pool.query.mockResolvedValueOnce({ rows: [DASHBOARD] });

      const req = mockReq({
        body: { ...BASE_BODY, dashboard_id: 'not-a-number' },
      });
      const res = mockRes();

      await upsertDashboard(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO dashboards'),
        expect.any(Array),
      );
      expect(res.status).toHaveBeenCalledWith(201);
    });
  });

  it('returns 500 on a DB error', async () => {
    pool.query.mockRejectedValueOnce(new Error('DB fail'));

    const req = mockReq({ body: BASE_BODY });
    const res = mockRes();

    await upsertDashboard(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});

// ─────────────────────────────────────────────
// deleteDashboard
// ─────────────────────────────────────────────
describe('deleteDashboard', () => {
  it('returns 200 when the dashboard is deleted', async () => {
    pool.query.mockResolvedValueOnce({ rowCount: 1 });

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await deleteDashboard(req, res);

    expect(pool.query).toHaveBeenCalledWith(
      'DELETE FROM dashboards WHERE dashboard_id = $1 RETURNING *',
      ['1'],
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Dashboard deleted successfully' });
  });

  it('returns 404 when the dashboard does not exist', async () => {
    pool.query.mockResolvedValueOnce({ rowCount: 0 });

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await deleteDashboard(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Dashboard not found' });
  });

  it('returns 500 on a DB error', async () => {
    pool.query.mockRejectedValueOnce(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await deleteDashboard(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});
