// tests/responses.controller.test.js
import ResponseController from '../controllers/responses.controller.js';
import SurveyResponseModel from '../models/responses.model.js';
import SurveyModel from '../models/survey.model.js';
import NotificationModel from '../models/notification.model.js';

jest.mock('../models/responses.model.js', () => ({
  create: jest.fn(),
  findByFormId: jest.fn(),
  findById: jest.fn(),
  delete: jest.fn(),
  deleteByFormId: jest.fn(),
}));

jest.mock('../models/survey.model.js', () => ({
  findById: jest.fn(),
  checkAndPromoteStatus: jest.fn(),
}));

jest.mock('../models/notification.model.js', () => ({
  pushToAdmins: jest.fn(),
}));

const RESPONSE_ROW = {
  response_id: 1,
  form_id: 7,
  user_id: 1,
  responses: {
    text_d9ef953e: '2 children',
    text_edc6c65f: ['Primary School', 'Secondary School'],
  },
  created_at: '2026-03-01T10:00:00.000Z',
};

const RESPONSE_DETAIL = {
  ...RESPONSE_ROW,
  role: 'parent',
  title: "Green Singapore: Parents, it's your turn!",
  schema_json: {
    pages: [
      {
        name: '6a9cf551-4e4d-4d10-987f-ee8cd7b1fc48',
        title: 'PART A',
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
  },
};

const FORM_RESPONSES = [
  {
    form_id: 7,
    title: "Green Singapore: Parents, it's your turn!",
    schema_json: RESPONSE_DETAIL.schema_json,
    responses: [
      {
        response_id: 1,
        responses: RESPONSE_ROW.responses,
        user_id: 1,
        user_role: 'parent',
        created_at: '2026-03-01T10:00:00.000Z',
      },
    ],
  },
];

const PUBLIC_SURVEY = {
  form_id: 7,
  survey_type: 'PUBLIC',
  status: 'open',
  title: "Green Singapore: Parents, it's your turn!",
};

const AUTHENTICATED_SURVEY = { ...PUBLIC_SURVEY, survey_type: 'AUTHENTICATED' };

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
  user: { user_id: 1, role: 'parent' },
  ...overrides,
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

describe('create', () => {
  const BODY = {
    form_id: 7,
    responses: RESPONSE_ROW.responses,
  };

  it('returns 201 with the new response', async () => {
    SurveyResponseModel.create.mockResolvedValue(RESPONSE_ROW);
    SurveyModel.checkAndPromoteStatus.mockResolvedValue(null);

    const req = mockReq({ body: BODY });
    const res = mockRes();

    await ResponseController.create(req, res);

    expect(SurveyResponseModel.create).toHaveBeenCalledWith({
      ...BODY,
      user_id: 1,
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(RESPONSE_ROW);
  });

  it('calls checkAndPromoteStatus with the new response form_id', async () => {
    SurveyResponseModel.create.mockResolvedValue(RESPONSE_ROW);
    SurveyModel.checkAndPromoteStatus.mockResolvedValue(null);

    const req = mockReq({ body: BODY });
    const res = mockRes();

    await ResponseController.create(req, res);

    expect(SurveyModel.checkAndPromoteStatus).toHaveBeenCalledWith(7);
  });

  it('skips checkAndPromoteStatus when form_id is falsy', async () => {
    SurveyResponseModel.create.mockResolvedValue({ ...RESPONSE_ROW, form_id: null });

    const req = mockReq({ body: { ...BODY, form_id: null } });
    const res = mockRes();

    await ResponseController.create(req, res);

    expect(SurveyModel.checkAndPromoteStatus).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('sets user_id to null when req.user is null', async () => {
    SurveyResponseModel.create.mockResolvedValue({ ...RESPONSE_ROW, user_id: null });
    SurveyModel.checkAndPromoteStatus.mockResolvedValue(null);

    const req = mockReq({ body: BODY, user: null });
    const res = mockRes();

    await ResponseController.create(req, res);

    expect(SurveyResponseModel.create).toHaveBeenCalledWith({
      ...BODY,
      user_id: null,
    });
  });

  it('sets user_id to null when req.user is undefined', async () => {
    SurveyResponseModel.create.mockResolvedValue({ ...RESPONSE_ROW, user_id: null });
    SurveyModel.checkAndPromoteStatus.mockResolvedValue(null);

    const req = mockReq({ body: BODY, user: undefined });
    const res = mockRes();

    await ResponseController.create(req, res);

    expect(SurveyResponseModel.create).toHaveBeenCalledWith({
      ...BODY,
      user_id: null,
    });
  });

  it('does not call pushToAdmins when checkAndPromoteStatus returns null', async () => {
    SurveyResponseModel.create.mockResolvedValue(RESPONSE_ROW);
    SurveyModel.checkAndPromoteStatus.mockResolvedValue(null);

    const req = mockReq({ body: BODY });
    const res = mockRes();

    await ResponseController.create(req, res);

    expect(NotificationModel.pushToAdmins).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('calls pushToAdmins with correct args when survey is promoted to ready', async () => {
    const PROMOTED_SURVEY = {
      form_id: 7,
      title: "Green Singapore: Parents, it's your turn!",
      status: 'ready',
    };
    SurveyResponseModel.create.mockResolvedValue(RESPONSE_ROW);
    SurveyModel.checkAndPromoteStatus.mockResolvedValue(PROMOTED_SURVEY);
    NotificationModel.pushToAdmins.mockResolvedValue([]);

    const req = mockReq({ body: BODY });
    const res = mockRes();

    await ResponseController.create(req, res);

    expect(NotificationModel.pushToAdmins).toHaveBeenCalledWith(
      'survey_ready',
      `Survey "${PROMOTED_SURVEY.title}" has reached its response target`,
      { surveyId: PROMOTED_SURVEY.form_id, surveyTitle: PROMOTED_SURVEY.title, link: '' },
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(RESPONSE_ROW);
  });

  it('returns 500 when pushToAdmins throws', async () => {
    const PROMOTED_SURVEY = {
      form_id: 7,
      title: "Green Singapore: Parents, it's your turn!",
      status: 'ready',
    };
    SurveyResponseModel.create.mockResolvedValue(RESPONSE_ROW);
    SurveyModel.checkAndPromoteStatus.mockResolvedValue(PROMOTED_SURVEY);
    NotificationModel.pushToAdmins.mockRejectedValue(new Error('Notification DB fail'));

    const req = mockReq({ body: BODY });
    const res = mockRes();

    await ResponseController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });

  it('returns 500 on a model error', async () => {
    SurveyResponseModel.create.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ body: BODY });
    const res = mockRes();

    await ResponseController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});

describe('getByFormId', () => {
  it('returns 200 with aggregated responses', async () => {
    SurveyResponseModel.findByFormId.mockResolvedValue(FORM_RESPONSES);

    const req = mockReq({ params: { formId: '7' } });
    const res = mockRes();

    await ResponseController.getByFormId(req, res);

    expect(SurveyResponseModel.findByFormId).toHaveBeenCalledWith('7');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(FORM_RESPONSES);
  });

  it('returns 200 with an empty responses array when no responses exist', async () => {
    SurveyResponseModel.findByFormId.mockResolvedValue([{ ...FORM_RESPONSES[0], responses: [] }]);

    const req = mockReq({ params: { formId: '7' } });
    const res = mockRes();

    await ResponseController.getByFormId(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('returns 500 on a model error', async () => {
    SurveyResponseModel.findByFormId.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { formId: '7' } });
    const res = mockRes();

    await ResponseController.getByFormId(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch responses' });
  });
});

describe('getByFormIdPublic', () => {
  it('returns 200 with responses for a PUBLIC survey', async () => {
    SurveyModel.findById.mockResolvedValue(PUBLIC_SURVEY);
    SurveyResponseModel.findByFormId.mockResolvedValue(FORM_RESPONSES);

    const req = mockReq({ params: { formId: '7' } });
    const res = mockRes();

    await ResponseController.getByFormIdPublic(req, res);

    expect(SurveyModel.findById).toHaveBeenCalledWith('7');
    expect(SurveyResponseModel.findByFormId).toHaveBeenCalledWith('7');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(FORM_RESPONSES);
  });

  it('returns 404 when the survey does not exist', async () => {
    SurveyModel.findById.mockResolvedValue(null);

    const req = mockReq({ params: { formId: '999' } });
    const res = mockRes();

    await ResponseController.getByFormIdPublic(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: 'Survey not found' });
    expect(SurveyResponseModel.findByFormId).not.toHaveBeenCalled();
  });

  it('returns 403 when the survey is AUTHENTICATED', async () => {
    SurveyModel.findById.mockResolvedValue(AUTHENTICATED_SURVEY);

    const req = mockReq({ params: { formId: '7' } });
    const res = mockRes();

    await ResponseController.getByFormIdPublic(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Survey is not public' });
    expect(SurveyResponseModel.findByFormId).not.toHaveBeenCalled();
  });

  it('returns 500 on a SurveyModel error', async () => {
    SurveyModel.findById.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { formId: '7' } });
    const res = mockRes();

    await ResponseController.getByFormIdPublic(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch public responses' });
  });

  it('returns 500 on a SurveyResponseModel error', async () => {
    SurveyModel.findById.mockResolvedValue(PUBLIC_SURVEY);
    SurveyResponseModel.findByFormId.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { formId: '7' } });
    const res = mockRes();

    await ResponseController.getByFormIdPublic(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch public responses' });
  });
});

describe('getOne', () => {
  it('returns 200 with the full response detail', async () => {
    SurveyResponseModel.findById.mockResolvedValue(RESPONSE_DETAIL);

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await ResponseController.getOne(req, res);

    expect(SurveyResponseModel.findById).toHaveBeenCalledWith('1');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(RESPONSE_DETAIL);
  });

  it('returns 404 when the response does not exist', async () => {
    SurveyResponseModel.findById.mockResolvedValue(null);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await ResponseController.getOne(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Response not found' });
  });

  it('returns 500 on a model error', async () => {
    SurveyResponseModel.findById.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await ResponseController.getOne(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error retrieving response' });
  });
});

describe('delete', () => {
  it('returns 200 when the response is deleted', async () => {
    SurveyResponseModel.delete.mockResolvedValue(true);

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await ResponseController.delete(req, res);

    expect(SurveyResponseModel.delete).toHaveBeenCalledWith('1');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Response deleted successfully' });
  });

  it('returns 404 when the response does not exist', async () => {
    SurveyResponseModel.delete.mockResolvedValue(false);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await ResponseController.delete(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Response not found' });
  });

  it('returns 500 on a model error', async () => {
    SurveyResponseModel.delete.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();

    await ResponseController.delete(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Delete failed' });
  });
});

describe('deleteByForm', () => {
  it('returns 200 with a confirmation message', async () => {
    SurveyResponseModel.deleteByFormId.mockResolvedValue(true);

    const req = mockReq({ params: { formId: '7' } });
    const res = mockRes();

    await ResponseController.deleteByForm(req, res);

    expect(SurveyResponseModel.deleteByFormId).toHaveBeenCalledWith('7');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'All responses for form 7 cleared' });
  });

  it('returns 200 even when no responses existed (deleteByFormId resolves false)', async () => {
    SurveyResponseModel.deleteByFormId.mockResolvedValue(false);

    const req = mockReq({ params: { formId: '7' } });
    const res = mockRes();

    await ResponseController.deleteByForm(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('returns 500 on a model error', async () => {
    SurveyResponseModel.deleteByFormId.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { formId: '7' } });
    const res = mockRes();

    await ResponseController.deleteByForm(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Batch delete failed' });
  });
});
