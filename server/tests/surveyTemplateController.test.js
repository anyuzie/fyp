// tests/surveyTemplate.controller.test.js
import SurveyTemplateController from '../controllers/surveyTemplate.controller.js';
import SurveyTemplateModel from '../models/surveyTemplate.model.js';

jest.mock('../models/surveyTemplate.model.js', () => ({
  findAll: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
}));

// ─────────────────────────────────────────────
// Fixtures
// ─────────────────────────────────────────────

const SCHEMA_JSON = {
  pages: [
    {
      name: '6a9cf551-4e4d-4d10-987f-ee8cd7b1fc48',
      title: 'PART A',
      description: 'GENERAL INFORMATION',
      elements: [
        {
          kind: 'single_choice',
          name: 'text_d9ef953e',
          type: 'radiogroup',
          title: 'I am a parent/guardian of',
          choices: [
            { text: '1 child', value: '1 child' },
            { text: '2 children', value: '2 children' },
          ],
          isRequired: true,
        },
      ],
    },
  ],
};

const TEMPLATE = {
  template_id: 1,
  title: 'Green Schools Template',
  description: 'A reusable template for sustainability surveys.',
  schema_json: SCHEMA_JSON,
  metadata: { isDirected: false },
  owner_id: 1,
  created_at: '2026-01-15T08:00:00.000Z',
};

const TEMPLATE_2 = {
  ...TEMPLATE,
  template_id: 2,
  title: 'Parent Engagement Template',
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
  user: { id: 1 },
  ...overrides,
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

// ─────────────────────────────────────────────
// getAll
// ─────────────────────────────────────────────
describe('getAll', () => {
  it('returns 200 with all templates', async () => {
    SurveyTemplateModel.findAll.mockResolvedValue([TEMPLATE, TEMPLATE_2]);

    const req = mockReq();
    const res = mockRes();

    await SurveyTemplateController.getAll(req, res);

    expect(SurveyTemplateModel.findAll).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([TEMPLATE, TEMPLATE_2]);
  });

  it('returns 200 with an empty array when no templates exist', async () => {
    SurveyTemplateModel.findAll.mockResolvedValue([]);

    const req = mockReq();
    const res = mockRes();

    await SurveyTemplateController.getAll(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([]);
  });

  it('returns 500 on a model error', async () => {
    SurveyTemplateModel.findAll.mockRejectedValue(new Error('DB fail'));

    const req = mockReq();
    const res = mockRes();

    await SurveyTemplateController.getAll(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch survey templates' });
  });
});

// ─────────────────────────────────────────────
// getById
// ─────────────────────────────────────────────
describe('getById', () => {
  it('returns 200 with the matching template', async () => {
    SurveyTemplateModel.findById.mockResolvedValue(TEMPLATE);

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await SurveyTemplateController.getById(req, res);

    expect(SurveyTemplateModel.findById).toHaveBeenCalledWith('1');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(TEMPLATE);
  });

  it('returns 404 when the template does not exist', async () => {
    SurveyTemplateModel.findById.mockResolvedValue(null);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await SurveyTemplateController.getById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Template not found' });
  });

  it('returns 500 on a model error', async () => {
    SurveyTemplateModel.findById.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await SurveyTemplateController.getById(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error retrieving survey template' });
  });
});

// ─────────────────────────────────────────────
// create
// ─────────────────────────────────────────────
describe('create', () => {
  const BASE_BODY = {
    title: 'Green Schools Template',
    description: 'A reusable template for sustainability surveys.',
    schema_json: SCHEMA_JSON,
    metadata: { isDirected: false },
  };

  it('returns 201 with the created template', async () => {
    SurveyTemplateModel.create.mockResolvedValue(TEMPLATE);

    const req = mockReq({ body: BASE_BODY });
    const res = mockRes();

    await SurveyTemplateController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Survey template created successfully',
      template: TEMPLATE,
    });
  });

  it('stamps owner_id from req.user.id', async () => {
    SurveyTemplateModel.create.mockResolvedValue(TEMPLATE);

    const req = mockReq({ body: BASE_BODY, user: { id: 42 } });
    const res = mockRes();

    await SurveyTemplateController.create(req, res);

    expect(SurveyTemplateModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ owner_id: 42 }),
    );
  });

  it('does not stamp owner_id when there is no logged-in user', async () => {
    SurveyTemplateModel.create.mockResolvedValue({ ...TEMPLATE, owner_id: null });

    const req = mockReq({ body: BASE_BODY, user: null });
    const res = mockRes();

    await SurveyTemplateController.create(req, res);

    const callArg = SurveyTemplateModel.create.mock.calls[0][0];
    expect(callArg.owner_id).toBeUndefined();
  });

  it('strips recipients from the body before passing to the model', async () => {
    SurveyTemplateModel.create.mockResolvedValue(TEMPLATE);

    const req = mockReq({
      body: { ...BASE_BODY, recipients: [101, 102] },
    });
    const res = mockRes();

    await SurveyTemplateController.create(req, res);

    const callArg = SurveyTemplateModel.create.mock.calls[0][0];
    expect(callArg.recipients).toBeUndefined();
  });

  it('returns 500 on a model error', async () => {
    SurveyTemplateModel.create.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ body: BASE_BODY });
    const res = mockRes();

    await SurveyTemplateController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to create survey template' });
  });
});

// ─────────────────────────────────────────────
// update
// ─────────────────────────────────────────────
describe('update', () => {
  it('returns 200 with the updated template', async () => {
    const updatedTemplate = { ...TEMPLATE, title: 'Renamed Template' };
    SurveyTemplateModel.update.mockResolvedValue(updatedTemplate);

    const req = mockReq({ params: { id: '1' }, body: { title: 'Renamed Template' } });
    const res = mockRes();

    await SurveyTemplateController.update(req, res);

    expect(SurveyTemplateModel.update).toHaveBeenCalledWith('1', { title: 'Renamed Template' });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Survey template updated successfully',
      template: updatedTemplate,
    });
  });

  it('returns 404 when the template does not exist', async () => {
    SurveyTemplateModel.update.mockResolvedValue(null);

    const req = mockReq({ params: { id: '999' }, body: { title: 'Ghost' } });
    const res = mockRes();

    await SurveyTemplateController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Template not found' });
  });

  it('returns 404 when model returns null due to empty fields', async () => {
    // model returns null when fields.length === 0
    SurveyTemplateModel.update.mockResolvedValue(null);

    const req = mockReq({ params: { id: '1' }, body: {} });
    const res = mockRes();

    await SurveyTemplateController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('returns 500 on a model error', async () => {
    SurveyTemplateModel.update.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' }, body: { title: 'X' } });
    const res = mockRes();

    await SurveyTemplateController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error updating survey template' });
  });
});

// ─────────────────────────────────────────────
// delete
// ─────────────────────────────────────────────
describe('delete', () => {
  it('returns 200 when the template is deleted', async () => {
    SurveyTemplateModel.delete.mockResolvedValue(true);

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await SurveyTemplateController.delete(req, res);

    expect(SurveyTemplateModel.delete).toHaveBeenCalledWith('1');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Survey template deleted successfully' });
  });

  it('returns 404 when the template does not exist', async () => {
    SurveyTemplateModel.delete.mockResolvedValue(false);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await SurveyTemplateController.delete(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Template not found' });
  });

  it('returns 500 on a model error', async () => {
    SurveyTemplateModel.delete.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await SurveyTemplateController.delete(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to delete survey template' });
  });
});
