// tests/survey.controller.test.js
import SurveyController from '../controllers/survey.controller.js';
import SurveyModel from '../models/survey.model.js';

jest.mock('../models/survey.model.js', () => ({
  findAll: jest.fn(),
  findPublicVisible: jest.fn(),
  findById: jest.fn(),
  findByToken: jest.fn(),
  getUserSchoolIds: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  checkAndPromoteStatus: jest.fn(),
  getSurveyByParentId: jest.fn(),
}));

const SCHEMA_WITH_QUESTIONS = {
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

const SCHEMA_EMPTY = { pages: [] };

const BASE_SURVEY = {
  form_id: 7,
  share_token: 'abc123hash',
  title: "Green Singapore: Parents, it's your turn!",
  description: 'Dear Parents, share your views on sustainable practices.',
  min_responses: 30,
  created_at: '2026-02-22T22:36:43.820Z',
  created_by: 1,
  survey_type: 'PUBLIC',
  tags: [],
  source_template_id: null,
  metadata: { isDirected: false },
  schema_json: SCHEMA_WITH_QUESTIONS,
  recipients: [],
  taker_school: null,
  is_starred: false,
  response_count: 0,
};

const SURVEY_DRAFT = {
  ...BASE_SURVEY,
  status: 'draft',
};

const SURVEY_OPEN = {
  ...BASE_SURVEY,
  status: 'open',
};

const SURVEY_READY = {
  ...BASE_SURVEY,
  status: 'ready',
};

const SURVEY_CLOSED = {
  ...BASE_SURVEY,
  status: 'closed',
};
const CREATED_SURVEY = {
  ...SURVEY_DRAFT,
  form_id: 8,
  share_token: 'abc12345678',
  status: 'draft',
  created_by: 1,
};

const AUTH_OPEN_SURVEY = {
  ...SURVEY_OPEN,
  survey_type: 'AUTHENTICATED',
  recipients: [101, 102],
};

const AUTH_READY_SURVEY = {
  ...SURVEY_READY,
  survey_type: 'AUTHENTICATED',
  recipients: [101, 102],
};

const toSurveySummary = (survey) => {
  const summary = { ...survey };
  delete summary.schema_json;
  return summary;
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

// user shape matches RDS user object populated by attachAppUser middleware
const mockReq = (overrides = {}) => ({
  params: {},
  query: {},
  body: {},
  user: { user_id: 1 },
  ...overrides,
});

beforeEach(() => {
  jest.clearAllMocks();
  process.env.FRONTEND_URL = 'https://example.com';
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

// ─────────────────────────────────────────────
// normalizeTags
// ─────────────────────────────────────────────
describe('normalizeTags', () => {
  it('returns [] for non-array input', () => {
    expect(SurveyController.normalizeTags(null)).toEqual([]);
    expect(SurveyController.normalizeTags('tag')).toEqual([]);
    expect(SurveyController.normalizeTags(undefined)).toEqual([]);
  });

  it('trims and returns string tags', () => {
    expect(SurveyController.normalizeTags(['  sustainability  ', 'green'])).toEqual([
      'sustainability',
      'green',
    ]);
  });

  it('extracts label from object tags', () => {
    expect(SurveyController.normalizeTags([{ label: 'Education' }])).toEqual(['Education']);
  });

  it('falls back to name when label is missing', () => {
    expect(SurveyController.normalizeTags([{ name: 'Environment' }])).toEqual(['Environment']);
  });

  it('filters out empty strings', () => {
    expect(SurveyController.normalizeTags(['', '  ', 'valid'])).toEqual(['valid']);
  });

  it('deduplicates tags', () => {
    expect(SurveyController.normalizeTags(['green', 'green', 'sustainability'])).toEqual([
      'green',
      'sustainability',
    ]);
  });

  it('caps at 20 tags', () => {
    const many = Array.from({ length: 25 }, (_, i) => `tag${i}`);
    expect(SurveyController.normalizeTags(many)).toHaveLength(20);
  });
});

// ─────────────────────────────────────────────
// getAllsurveys
// ─────────────────────────────────────────────
describe('getAllsurveys', () => {
  it('returns 200 with a list of surveys', async () => {
    SurveyModel.findAll.mockResolvedValue([SURVEY_DRAFT, SURVEY_OPEN, SURVEY_READY, SURVEY_CLOSED]);

    const req = mockReq({ query: {} });
    const res = mockRes();

    await SurveyController.getAllsurveys(req, res);

    expect(SurveyModel.findAll).toHaveBeenCalledWith({
      status: undefined,
      type: undefined,
      excludeDrafts: true,
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([
      toSurveySummary(SURVEY_DRAFT),
      toSurveySummary(SURVEY_OPEN),
      toSurveySummary(SURVEY_READY),
      toSurveySummary(SURVEY_CLOSED),
    ]);
  });

  it('passes userId: undefined when there is no logged-in user', async () => {
    SurveyModel.findAll.mockResolvedValue([SURVEY_OPEN]);

    const req = mockReq({ user: undefined, query: {} });
    const res = mockRes();

    await SurveyController.getAllsurveys(req, res);

    expect(SurveyModel.findAll).toHaveBeenCalledWith({
      status: undefined,
      type: undefined,
      excludeDrafts: true,
    });
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('returns 400 for an invalid status value', async () => {
    const req = mockReq({ query: { status: 'pending' } });
    const res = mockRes();

    await SurveyController.getAllsurveys(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid status parameter' });
  });

  it('accepts all valid status values', async () => {
    SurveyModel.findAll.mockResolvedValue([]);

    for (const status of ['draft', 'open', 'ready', 'closed']) {
      const req = mockReq({ query: { status } });
      const res = mockRes();
      await SurveyController.getAllsurveys(req, res);
      expect(res.status).toHaveBeenCalledWith(200);
    }
  });

  it('returns 500 on a model error', async () => {
    SurveyModel.findAll.mockRejectedValue(new Error('DB error'));

    const req = mockReq({ query: {} });
    const res = mockRes();

    await SurveyController.getAllsurveys(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to retrieve surveys' });
  });
});

// ─────────────────────────────────────────────
// getPublicSurveys
// ─────────────────────────────────────────────
describe('getPublicSurveys', () => {
  it('calls findAll with status=open and type=PUBLIC', async () => {
    SurveyModel.findPublicVisible.mockResolvedValue([SURVEY_OPEN]);

    const req = mockReq();
    const res = mockRes();

    await SurveyController.getPublicSurveys(req, res);

    expect(SurveyModel.findPublicVisible).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([toSurveySummary(SURVEY_OPEN)]);
  });

  it('returns 500 on a model error', async () => {
    SurveyModel.findPublicVisible.mockRejectedValue(new Error('DB error'));

    const req = mockReq();
    const res = mockRes();

    await SurveyController.getPublicSurveys(req, res);

    expect(SurveyModel.findPublicVisible).toHaveBeenCalledTimes(1);
    expect(SurveyModel.findPublicVisible).toHaveBeenCalledWith();
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Failed to retrieve public surveys',
    });
  });
});

// ─────────────────────────────────────────────
// getById
// ─────────────────────────────────────────────
describe('getById', () => {
  it('passes req.user.user_id to SurveyModel.findById', async () => {
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_OPEN });

    const req = mockReq({ params: { id: '7' }, user: { user_id: 1, id: 1 } });
    const res = mockRes();

    await SurveyController.getById(req, res);

    expect(SurveyModel.findById).toHaveBeenCalledWith('7', 1);
  });

  it('attaches shareableLink for a ready survey', async () => {
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_READY });

    const req = mockReq({ params: { id: '7' } });
    const res = mockRes();

    await SurveyController.getById(req, res);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ shareableLink: expect.any(String) }),
    );
  });

  it('does not attach shareableLink for a draft survey', async () => {
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT });

    const req = mockReq({ params: { id: '7' } });
    const res = mockRes();

    await SurveyController.getById(req, res);

    const returned = res.json.mock.calls[0][0];
    expect(returned.shareableLink).toBeUndefined();
  });

  it('returns 404 when the survey does not exist', async () => {
    SurveyModel.findById.mockResolvedValue(null);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await SurveyController.getById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Survey not found' });
  });

  it('returns 500 on a model error', async () => {
    SurveyModel.findById.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '7' } });
    const res = mockRes();

    await SurveyController.getById(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error fetching survey' });
  });
});

// ─────────────────────────────────────────────
// getByToken
// ─────────────────────────────────────────────
describe('getByToken', () => {
  it('returns 404 when survey is not found', async () => {
    SurveyModel.findByToken.mockResolvedValue(null);

    const req = mockReq({ params: { token: 'missing-token' } });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('missing-token');
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Survey not found' });
  });

  it('allows anyone to access a PUBLIC open survey', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...SURVEY_OPEN });

    const req = mockReq({ params: { token: 'abc123hash' }, user: undefined });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        share_token: 'abc123hash',
        shareableLink: 'https://example.com/surveys/respond/abc123hash',
      }),
    );
  });

  it('allows anyone to access a PUBLIC ready survey', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...SURVEY_READY });

    const req = mockReq({ params: { token: 'abc123hash' }, user: null });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'ready',
        shareableLink: 'https://example.com/surveys/respond/abc123hash',
      }),
    );
  });

  it('denies non-admin access to a PUBLIC draft survey', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...SURVEY_DRAFT });

    const req = mockReq({ params: { token: 'abc123hash' }, user: { user_id: 1, role: 'parent' } });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Access denied' });
  });

  it('denies anonymous access to a PUBLIC closed survey', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...SURVEY_CLOSED });

    const req = mockReq({ params: { token: 'abc123hash' }, user: null });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Access denied' });
  });

  it('allows admin access to a PUBLIC draft survey', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...SURVEY_DRAFT });

    const req = mockReq({
      params: { token: 'abc123hash' },
      user: { user_id: 999, role: 'admin' },
    });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'draft',
        shareableLink: 'https://example.com/surveys/respond/abc123hash',
      }),
    );
  });

  it('allows admin access to a PUBLIC closed survey', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...SURVEY_CLOSED });

    const req = mockReq({
      params: { token: 'abc123hash' },
      user: { user_id: 999, role: 'admin' },
    });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'closed',
        shareableLink: 'https://example.com/surveys/respond/abc123hash',
      }),
    );
  });

  it('returns 401 for AUTHENTICATED open survey when user is not logged in', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...AUTH_OPEN_SURVEY });

    const req = mockReq({ params: { token: 'abc123hash' }, user: null });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(SurveyModel.getUserSchoolIds).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Authentication required' });
  });

  it('allows linked parent to access AUTHENTICATED open survey', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...AUTH_OPEN_SURVEY });
    SurveyModel.getUserSchoolIds.mockResolvedValue([999, 101]);

    const req = mockReq({
      params: { token: 'abc123hash' },
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(SurveyModel.getUserSchoolIds).toHaveBeenCalledWith(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        survey_type: 'AUTHENTICATED',
        shareableLink: 'https://example.com/surveys/respond/abc123hash',
      }),
    );
  });

  it('allows linked parent to access AUTHENTICATED ready survey', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...AUTH_READY_SURVEY });
    SurveyModel.getUserSchoolIds.mockResolvedValue([102]);

    const req = mockReq({
      params: { token: 'abc123hash' },
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(SurveyModel.getUserSchoolIds).toHaveBeenCalledWith(1);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('denies authenticated user not linked to recipient schools', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...AUTH_OPEN_SURVEY });
    SurveyModel.getUserSchoolIds.mockResolvedValue([555, 666]);

    const req = mockReq({
      params: { token: 'abc123hash' },
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(SurveyModel.getUserSchoolIds).toHaveBeenCalledWith(1);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Access denied' });
  });

  it('allows admin to access AUTHENTICATED open survey even without school match', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...AUTH_OPEN_SURVEY });
    SurveyModel.getUserSchoolIds.mockResolvedValue([555, 666]);

    const req = mockReq({
      params: { token: 'abc123hash' },
      user: { user_id: 999, role: 'admin' },
    });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(SurveyModel.findByToken).toHaveBeenCalledWith('abc123hash');
    expect(SurveyModel.getUserSchoolIds).toHaveBeenCalledWith(999);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        shareableLink: 'https://example.com/surveys/respond/abc123hash',
      }),
    );
  });

  it('treats missing recipients as empty array and denies non-admin user', async () => {
    SurveyModel.findByToken.mockResolvedValue({
      ...AUTH_OPEN_SURVEY,
      recipients: null,
    });
    SurveyModel.getUserSchoolIds.mockResolvedValue([101]);

    const req = mockReq({
      params: { token: 'abc123hash' },
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Access denied' });
  });

  it('handles string recipient ids by converting them to numbers', async () => {
    SurveyModel.findByToken.mockResolvedValue({
      ...AUTH_OPEN_SURVEY,
      recipients: ['101', '102'],
    });
    SurveyModel.getUserSchoolIds.mockResolvedValue([102]);

    const req = mockReq({
      params: { token: 'abc123hash' },
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        shareableLink: 'https://example.com/surveys/respond/abc123hash',
      }),
    );
  });

  it('returns 403 for unsupported survey state combination', async () => {
    SurveyModel.findByToken.mockResolvedValue({
      ...SURVEY_OPEN,
      survey_type: 'PRIVATE',
      status: 'open',
    });

    const req = mockReq({
      params: { token: 'abc123hash' },
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Access denied' });
  });

  it('returns 500 when findByToken throws', async () => {
    SurveyModel.findByToken.mockRejectedValue(new Error('DB error'));

    const req = mockReq({ params: { token: 'abc123hash' } });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error fetching survey' });
  });

  it('returns 500 when getUserSchoolIds throws', async () => {
    SurveyModel.findByToken.mockResolvedValue({ ...AUTH_OPEN_SURVEY });
    SurveyModel.getUserSchoolIds.mockRejectedValue(new Error('DB error'));

    const req = mockReq({
      params: { token: 'abc123hash' },
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getByToken(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error fetching survey' });
  });
});

// ─────────────────────────────────────────────
// getPublicById
// ─────────────────────────────────────────────
describe.skip('getPublicById', () => {
  it('returns 200 for a PUBLIC survey', async () => {
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_OPEN });

    const req = mockReq({ params: { id: '7' } });
    const res = mockRes();

    await SurveyController.getPublicById(req, res);

    expect(SurveyModel.findById).toHaveBeenCalledWith('7');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ form_id: 7 }));
  });

  it('returns 403 when survey_type is AUTHENTICATED', async () => {
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_OPEN, survey_type: 'AUTHENTICATED' });

    const req = mockReq({ params: { id: '7' } });
    const res = mockRes();

    await SurveyController.getPublicById(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Survey is not public' });
  });

  it('returns 404 when the survey does not exist', async () => {
    SurveyModel.findById.mockResolvedValue(null);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await SurveyController.getPublicById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Survey not found' });
  });

  it('returns 500 on a model error', async () => {
    SurveyModel.findById.mockRejectedValue(new Error('fail'));

    const req = mockReq({ params: { id: '7' } });
    const res = mockRes();

    await SurveyController.getPublicById(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error fetching public survey' });
  });
});

// ─────────────────────────────────────────────
// createSurvey
// ─────────────────────────────────────────────
describe('createSurvey', () => {
  const BASE_BODY = {
    title: "Green Singapore: Parents, it's your turn!",
    description: SURVEY_DRAFT.description,
    schema_json: SCHEMA_WITH_QUESTIONS,
    metadata: { isDirected: false },
    min_responses: 30,
    tags: ['sustainability', 'green'],
  };

  it('creates a survey and returns 201 with a shareable link', async () => {
    SurveyModel.create.mockResolvedValue(CREATED_SURVEY);

    const req = mockReq({ body: BASE_BODY });
    const res = mockRes();

    await SurveyController.createSurvey(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Survey created successfully',
        link: `https://example.com/surveys/respond/${CREATED_SURVEY.share_token}`,
        newSurvey: CREATED_SURVEY,
      }),
    );
  });

  it('sets survey_type to PUBLIC when metadata.isDirected is false', async () => {
    SurveyModel.create.mockResolvedValue(CREATED_SURVEY);

    const req = mockReq({ body: { ...BASE_BODY, metadata: { isDirected: false } } });
    const res = mockRes();

    await SurveyController.createSurvey(req, res);

    expect(SurveyModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ survey_type: 'PUBLIC' }),
    );
  });

  it('defaults survey_type to AUTHENTICATED when isDirected is not false', async () => {
    SurveyModel.create.mockResolvedValue(CREATED_SURVEY);

    const req = mockReq({ body: { ...BASE_BODY, metadata: { isDirected: true } } });
    const res = mockRes();

    await SurveyController.createSurvey(req, res);

    expect(SurveyModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ survey_type: 'AUTHENTICATED' }),
    );
  });

  it('respects an explicit survey_type from the body', async () => {
    SurveyModel.create.mockResolvedValue(CREATED_SURVEY);

    const req = mockReq({
      body: { ...BASE_BODY, survey_type: 'AUTHENTICATED', metadata: {} },
    });
    const res = mockRes();

    await SurveyController.createSurvey(req, res);

    expect(SurveyModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ survey_type: 'AUTHENTICATED' }),
    );
  });

  it('normalizes the tags array before passing to the model', async () => {
    SurveyModel.create.mockResolvedValue(CREATED_SURVEY);

    const req = mockReq({
      body: { ...BASE_BODY, tags: ['  sustainability  ', 'green', 'green'] },
    });
    const res = mockRes();

    await SurveyController.createSurvey(req, res);

    expect(SurveyModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ tags: ['sustainability', 'green'] }),
    );
  });

  it('passes undefined for tags when the field is absent from body', async () => {
    SurveyModel.create.mockResolvedValue(CREATED_SURVEY);

    const req = mockReq({
      body: {
        title: BASE_BODY.title,
        description: BASE_BODY.description,
        schema_json: BASE_BODY.schema_json,
        metadata: BASE_BODY.metadata,
        min_responses: BASE_BODY.min_responses,
        // tags intentionally omitted
      },
    });
    const res = mockRes();

    await SurveyController.createSurvey(req, res);

    const callArg = SurveyModel.create.mock.calls[0][0];
    expect(callArg.tags).toBeUndefined();
  });

  it('stamps created_by from req.user.user_id', async () => {
    SurveyModel.create.mockResolvedValue(CREATED_SURVEY);

    // controller uses req.user?.user_id for created_by
    const req = mockReq({ body: BASE_BODY, user: { user_id: 42 } });
    const res = mockRes();

    await SurveyController.createSurvey(req, res);

    expect(SurveyModel.create).toHaveBeenCalledWith(expect.objectContaining({ created_by: 42 }));
  });

  it('returns 500 on a model error', async () => {
    SurveyModel.create.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ body: BASE_BODY });
    const res = mockRes();

    await SurveyController.createSurvey(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Could not create survey' });
  });
});

// ─────────────────────────────────────────────
// update
// ─────────────────────────────────────────────
describe('update', () => {
  it('returns 400 when the request body is empty', async () => {
    const req = mockReq({ params: { id: '7' }, body: {} });
    const res = mockRes();

    await SurveyController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'No fields to update' });
  });

  it('returns 400 when body contains a status field', async () => {
    const req = mockReq({ params: { id: '7' }, body: { status: 'open' } });
    const res = mockRes();

    await SurveyController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to edit status using this method',
    });
  });

  it('returns 404 when the survey does not exist', async () => {
    SurveyModel.findById.mockResolvedValue(null);

    const req = mockReq({ params: { id: '999' }, body: { title: 'New Title' } });
    const res = mockRes();

    await SurveyController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: 'Survey not found' });
  });

  it('returns 403 when the user does not own the survey', async () => {
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT, created_by: 999 });

    const req = mockReq({ params: { id: '7' }, body: { title: 'New Title' } });
    const res = mockRes();

    await SurveyController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      error: 'You do not have permission to edit this survey',
    });
  });

  it('returns 400 when trying to edit schema_json on a live (open) survey', async () => {
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_OPEN });

    const req = mockReq({
      params: { id: '7' },
      body: { schema_json: SCHEMA_WITH_QUESTIONS },
      user: { user_id: 1, id: 1 },
    });
    const res = mockRes();

    await SurveyController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Cannot edit questions while survey is live.',
    });
  });

  it('allows schema_json edits on a draft survey', async () => {
    const updatedSurvey = { ...SURVEY_DRAFT, schema_json: SCHEMA_WITH_QUESTIONS };
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT });
    SurveyModel.update.mockResolvedValue(updatedSurvey);

    const req = mockReq({
      params: { id: '7' },
      body: { schema_json: SCHEMA_WITH_QUESTIONS },
      user: { user_id: 1, id: 1 },
    });
    const res = mockRes();

    await SurveyController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(updatedSurvey);
  });

  it('passes recipients updates through to the model', async () => {
    const updatedSurvey = { ...SURVEY_DRAFT, recipients: [101, 202] };
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT });
    SurveyModel.update.mockResolvedValue(updatedSurvey);

    const req = mockReq({
      params: { id: '7' },
      body: { recipients: [101, 202] },
      user: { user_id: 1, id: 1 },
    });
    const res = mockRes();

    await SurveyController.update(req, res);

    expect(SurveyModel.update).toHaveBeenCalledWith('7', { recipients: [101, 202] });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(updatedSurvey);
  });

  it('updates title successfully and returns 200', async () => {
    const updatedSurvey = { ...SURVEY_DRAFT, title: 'Renamed Survey' };
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT });
    SurveyModel.update.mockResolvedValue(updatedSurvey);

    // controller uses req.user.id for ownership check and update
    const req = mockReq({
      params: { id: '7' },
      body: { title: 'Renamed Survey' },
      user: { user_id: 1, id: 1 },
    });
    const res = mockRes();

    await SurveyController.update(req, res);

    expect(SurveyModel.update).toHaveBeenCalledWith('7', { title: 'Renamed Survey' });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(updatedSurvey);
  });

  it('returns 404 when the model update returns null', async () => {
    SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT });
    SurveyModel.update.mockResolvedValue(null);

    const req = mockReq({
      params: { id: '7' },
      body: { title: 'X' },
      user: { user_id: 1, id: 1 },
    });
    const res = mockRes();

    await SurveyController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Survey not found' });
  });

  it('returns 500 on a model error', async () => {
    SurveyModel.findById.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '7' }, body: { title: 'X' } });
    const res = mockRes();

    await SurveyController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

// ─────────────────────────────────────────────
// updateStatus
// ─────────────────────────────────────────────
describe('updateStatus', () => {
  // ── draft → open ────────────────────────────
  describe('transitioning to open', () => {
    it('succeeds for a valid draft survey with questions', async () => {
      SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT });
      SurveyModel.update.mockResolvedValue({ ...SURVEY_OPEN });

      // controller uses req.user.id for ownership check
      const req = mockReq({
        params: { id: '7' },
        body: { status: 'open' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(SurveyModel.update).toHaveBeenCalledWith('7', { status: 'open' });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Survey is now open' }),
      );
    });

    it('parses schema_json when it is stored as a JSON string', async () => {
      SurveyModel.findById.mockResolvedValue({
        ...SURVEY_DRAFT,
        schema_json: JSON.stringify(SCHEMA_WITH_QUESTIONS),
      });
      SurveyModel.update.mockResolvedValue({ ...SURVEY_OPEN });

      const req = mockReq({
        params: { id: '7' },
        body: { status: 'open' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
    });

    it('returns 400 when current status is not draft', async () => {
      SurveyModel.findById.mockResolvedValue({ ...SURVEY_CLOSED });

      const req = mockReq({
        params: { id: '7' },
        body: { status: 'open' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: expect.stringContaining('Cannot open survey') }),
      );
    });

    it('returns 400 when the survey has no title', async () => {
      SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT, title: null });

      const req = mockReq({
        params: { id: '7' },
        body: { status: 'open' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Title is required.' });
    });

    it('returns 400 when schema_json has no pages', async () => {
      SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT, schema_json: SCHEMA_EMPTY });

      const req = mockReq({
        params: { id: '7' },
        body: { status: 'open' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Cannot publish a survey without questions.',
      });
    });

    it('returns 400 when pages exist but all elements arrays are empty', async () => {
      SurveyModel.findById.mockResolvedValue({
        ...SURVEY_DRAFT,
        schema_json: { pages: [{ elements: [] }, { elements: [] }] },
      });

      const req = mockReq({
        params: { id: '7' },
        body: { status: 'open' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Cannot publish a survey without questions.',
      });
    });
  });

  // ── open / ready → closed ───────────────────
  describe('transitioning to closed', () => {
    it('closes an open survey', async () => {
      SurveyModel.findById.mockResolvedValue({ ...SURVEY_OPEN });
      SurveyModel.update.mockResolvedValue({ ...SURVEY_CLOSED });

      const req = mockReq({
        params: { id: '7' },
        body: { status: 'closed' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Survey is now closed' }),
      );
    });

    it('closes a ready survey', async () => {
      SurveyModel.findById.mockResolvedValue({ ...SURVEY_READY });
      SurveyModel.update.mockResolvedValue({ ...SURVEY_CLOSED });

      const req = mockReq({
        params: { id: '7' },
        body: { status: 'closed' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
    });

    it('returns 400 when trying to close a draft', async () => {
      SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT });

      const req = mockReq({
        params: { id: '7' },
        body: { status: 'closed' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Survey cannot be closed from its current state.',
      });
    });
  });

  // ── blocked transitions ──────────────────────
  describe('blocked status transitions', () => {
    it.each(['ready', 'draft'])(
      'returns 400 when manually setting status to "%s"',
      async (blockedStatus) => {
        SurveyModel.findById.mockResolvedValue({ ...SURVEY_OPEN });

        const req = mockReq({
          params: { id: '7' },
          body: { status: blockedStatus },
          user: { user_id: 1, id: 1 },
        });
        const res = mockRes();

        await SurveyController.updateStatus(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith(
          expect.objectContaining({
            error: expect.stringContaining('Invalid status transition'),
          }),
        );
      },
    );
  });

  // ── access control ───────────────────────────
  describe('access control', () => {
    it('returns 404 when survey does not exist', async () => {
      SurveyModel.findById.mockResolvedValue(null);

      const req = mockReq({
        params: { id: '999' },
        body: { status: 'open' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Survey not found' });
    });

    it('returns 403 when the user does not own the survey', async () => {
      SurveyModel.findById.mockResolvedValue({ ...SURVEY_DRAFT, created_by: 999 });

      const req = mockReq({
        params: { id: '7' },
        body: { status: 'open' },
        user: { user_id: 1, id: 1 },
      });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Access denied' });
    });

    it('returns 500 on a model error', async () => {
      SurveyModel.findById.mockRejectedValue(new Error('DB fail'));

      const req = mockReq({ params: { id: '7' }, body: { status: 'open' } });
      const res = mockRes();

      await SurveyController.updateStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: 'Status update failed' }),
      );
    });
  });
});

// ─────────────────────────────────────────────
// delete
// ─────────────────────────────────────────────
describe('delete', () => {
  it('returns 200 when the survey is deleted', async () => {
    SurveyModel.findById.mockResolvedValue({ created_by: 1 });
    SurveyModel.delete.mockResolvedValue(true);

    const req = mockReq({ params: { id: '7' }, user: { id: 1 } });
    const res = mockRes();

    await SurveyController.delete(req, res);

    expect(SurveyModel.delete).toHaveBeenCalledWith('7');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Deleted successfully' });
  });

  it('returns 404 when the survey does not exist', async () => {
    SurveyModel.findById.mockResolvedValue(null);
    SurveyModel.delete.mockResolvedValue(false);

    const req = mockReq({ params: { id: '999' } });
    const res = mockRes();

    await SurveyController.delete(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Survey not found' });
  });

  it('returns 500 on a model error', async () => {
    SurveyModel.findById.mockResolvedValue({ created_by: 1 });
    SurveyModel.delete.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({ params: { id: '7' }, user: { id: 1 } });
    const res = mockRes();

    await SurveyController.delete(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ error: 'Delete failed' }));
  });
});

// ─────────────────────────────────────────────
// getParentSurveys
// ─────────────────────────────────────────────
describe('getParentSurveys', () => {
  const PARENT_SURVEY_TODO = {
    ...SURVEY_OPEN,
    survey_type: 'AUTHENTICATED',
    has_responded: false,
    school_logo: 'school-a.png',
  };
  const PARENT_SURVEY_DONE = {
    ...SURVEY_READY,
    survey_type: 'AUTHENTICATED',
    has_responded: true,
    school_logo: 'school-b.png',
  };
  const PARENT_SURVEY_PUBLIC = {
    ...SURVEY_OPEN,
    survey_type: 'PUBLIC',
    has_responded: false,
    school_logo: 'school-public.png',
  };

  it('returns 200 with surveys for the authenticated parent', async () => {
    SurveyModel.getSurveyByParentId.mockResolvedValue([PARENT_SURVEY_TODO, PARENT_SURVEY_DONE]);

    const req = mockReq({
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getParentSurveys(req, res);

    expect(SurveyModel.getSurveyByParentId).toHaveBeenCalledTimes(1);
    expect(SurveyModel.getSurveyByParentId).toHaveBeenCalledWith(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([
      toSurveySummary(PARENT_SURVEY_TODO),
      toSurveySummary(PARENT_SURVEY_DONE),
    ]);
  });

  it('returns parent summary fields including school_logo and has_responded', async () => {
    SurveyModel.getSurveyByParentId.mockResolvedValue([PARENT_SURVEY_DONE]);

    const req = mockReq({
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getParentSurveys(req, res);

    expect(res.json).toHaveBeenCalledWith([
      expect.objectContaining({
        form_id: PARENT_SURVEY_DONE.form_id,
        school_logo: 'school-b.png',
        has_responded: true,
      }),
    ]);
    expect(res.json.mock.calls[0][0][0].schema_json).toBeUndefined();
  });

  it('does not re-filter the already-screened parent list statuses from the model', async () => {
    SurveyModel.getSurveyByParentId.mockResolvedValue([PARENT_SURVEY_TODO, PARENT_SURVEY_PUBLIC]);

    const req = mockReq({
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getParentSurveys(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([
      toSurveySummary(PARENT_SURVEY_TODO),
      toSurveySummary(PARENT_SURVEY_PUBLIC),
    ]);
  });

  it('returns 200 with an empty array when parent has no surveys', async () => {
    SurveyModel.getSurveyByParentId.mockResolvedValue([]);

    const req = mockReq({
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getParentSurveys(req, res);

    expect(SurveyModel.getSurveyByParentId).toHaveBeenCalledTimes(1);
    expect(SurveyModel.getSurveyByParentId).toHaveBeenCalledWith(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([]);
  });

  it('returns 401 when req.user is missing', async () => {
    const req = mockReq({ user: undefined });
    const res = mockRes();

    await SurveyController.getParentSurveys(req, res);

    expect(SurveyModel.getSurveyByParentId).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Authenticated parent not found',
    });
  });

  it('returns 401 when req.user.user_id is missing', async () => {
    const req = mockReq({
      user: { role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getParentSurveys(req, res);

    expect(SurveyModel.getSurveyByParentId).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Authenticated parent not found',
    });
  });

  it('returns 401 when req.user.user_id is null', async () => {
    const req = mockReq({
      user: { user_id: null, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getParentSurveys(req, res);

    expect(SurveyModel.getSurveyByParentId).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Authenticated parent not found',
    });
  });

  it('returns 500 when getSurveyByParentId throws', async () => {
    SurveyModel.getSurveyByParentId.mockRejectedValue(new Error('DB fail'));

    const req = mockReq({
      user: { user_id: 1, role: 'parent' },
    });
    const res = mockRes();

    await SurveyController.getParentSurveys(req, res);

    expect(SurveyModel.getSurveyByParentId).toHaveBeenCalledTimes(1);
    expect(SurveyModel.getSurveyByParentId).toHaveBeenCalledWith(1);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Failed to fetch parent surveys',
    });
  });
});
