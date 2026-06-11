// tests/optIn.controller.test.js
import OptInController from '../controllers/optIn.controller.js';
import OptInModel from '../models/optIn.model.js';

jest.mock('../models/optIn.model.js', () => ({
  create: jest.fn(),
  findAll: jest.fn(),
}));

// ─────────────────────────────────────────────
// Fixtures — shapes match actual DB schema
// ─────────────────────────────────────────────

const OPT_IN = {
  opt_in_id: 1,
  survey_id: 7,
  response_id: 1,
  name: 'Jane Doe',
  email: 'jane.doe@example.com',
  created_at: '2026-03-01T10:00:00.000Z',
};

const OPT_IN_ANONYMOUS = {
  opt_in_id: 2,
  survey_id: null,
  response_id: null,
  name: 'John Smith',
  email: 'john.smith@example.com',
  created_at: '2026-03-02T09:00:00.000Z',
};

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
// create
// ─────────────────────────────────────────────
describe('create', () => {
  const BASE_BODY = {
    surveyId: 7,
    responseId: 1,
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
  };

  it('returns 201 with the created opt-in record', async () => {
    OptInModel.create.mockResolvedValue(OPT_IN);

    const req = mockReq({ body: BASE_BODY });
    const res = mockRes();

    await OptInController.create(req, res);

    expect(OptInModel.create).toHaveBeenCalledWith(BASE_BODY);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(OPT_IN);
  });

  it('creates successfully without surveyId and responseId (nullable FKs)', async () => {
    OptInModel.create.mockResolvedValue(OPT_IN_ANONYMOUS);

    const req = mockReq({ body: { name: 'John Smith', email: 'john.smith@example.com' } });
    const res = mockRes();

    await OptInController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(OPT_IN_ANONYMOUS);
  });

  it('returns 400 when name is missing', async () => {
    const req = mockReq({ body: { email: 'jane.doe@example.com' } });
    const res = mockRes();

    await OptInController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Name and Email are required' });
    expect(OptInModel.create).not.toHaveBeenCalled();
  });

  it('returns 400 when email is missing', async () => {
    const req = mockReq({ body: { name: 'Jane Doe' } });
    const res = mockRes();

    await OptInController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Name and Email are required' });
    expect(OptInModel.create).not.toHaveBeenCalled();
  });

  it('returns 400 when both name and email are missing', async () => {
    const req = mockReq({ body: {} });
    const res = mockRes();

    await OptInController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Name and Email are required' });
    expect(OptInModel.create).not.toHaveBeenCalled();
  });

  it('returns 500 on a model error', async () => {
    OptInModel.create.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ body: BASE_BODY });
    const res = mockRes();

    await OptInController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to save opt-in details' });
  });
});

// ─────────────────────────────────────────────
// getAll
// ─────────────────────────────────────────────
describe('getAll', () => {
  it('returns 200 with all opt-in records', async () => {
    OptInModel.findAll.mockResolvedValue([OPT_IN, OPT_IN_ANONYMOUS]);

    const req = mockReq();
    const res = mockRes();

    await OptInController.getAll(req, res);

    expect(OptInModel.findAll).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([OPT_IN, OPT_IN_ANONYMOUS]);
  });

  it('returns 200 with an empty array when no opt-ins exist', async () => {
    OptInModel.findAll.mockResolvedValue([]);

    const req = mockReq();
    const res = mockRes();

    await OptInController.getAll(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([]);
  });

  it('returns 500 on a model error', async () => {
    OptInModel.findAll.mockRejectedValue(new Error('DB fail'));

    const req = mockReq();
    const res = mockRes();

    await OptInController.getAll(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to retrieve records' });
  });
});
