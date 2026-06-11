import { apiFetch } from '@/src/lib/api/client';
import { createSurveyFromForm, updateSurveyStatus } from '@/src/lib/api/surveys';
import type { SurveyCreationForm } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/types';

jest.mock('@/src/lib/api/client', () => ({
  apiFetch: jest.fn(),
}));

function makeForm(overrides: Partial<SurveyCreationForm> = {}): SurveyCreationForm {
  return {
    title: '  Student Travel Survey  ',
    description: '  Understand commuting patterns  ',
    isDirected: true,
    recipients: [
      { id: '11', label: 'School A' },
      { id: '22', label: 'School B' },
    ],
    minResponse: 25,
    tags: [' sustainability ', ' transport '],
    sections: [],
    surveyJson: {
      pages: [
        {
          name: 'page-1',
          title: 'Section 1',
          elements: [],
        },
      ],
    },
    ...overrides,
  };
}

describe('surveys api', () => {
  const mockApiFetch = apiFetch as jest.MockedFunction<typeof apiFetch>;

  beforeEach(() => {
    mockApiFetch.mockReset();
  });

  it('creates a survey draft from form data', async () => {
    const form = makeForm();

    mockApiFetch.mockResolvedValue({
      newSurvey: { form_id: 77 },
      link: '/surveys/respond/ST-123',
    });

    await createSurveyFromForm(form, 'draft');

    expect(mockApiFetch).toHaveBeenCalledWith('/api/surveys', {
      method: 'POST',
      body: {
        title: 'Student Travel Survey',
        description: 'Understand commuting patterns',
        status: 'draft',
        minResponse: 25,
        recipients: [11, 22],
        tags: ['sustainability', 'transport'],
        schema_json: form.surveyJson,
        metadata: {
          isDirected: true,
        },
      },
    });
  });

  it('creates an open survey and clears recipients when it is public', async () => {
    const form = makeForm({
      isDirected: false,
      recipients: [{ id: '11', label: 'School A' }],
      minResponse: '',
      tags: [' awareness '],
    });

    mockApiFetch.mockResolvedValue({
      newSurvey: { form_id: 88 },
      link: '/surveys/respond/ST-456',
    });

    await createSurveyFromForm(form, 'open');

    expect(mockApiFetch).toHaveBeenCalledWith('/api/surveys', {
      method: 'POST',
      body: {
        title: 'Student Travel Survey',
        description: 'Understand commuting patterns',
        status: 'open',
        minResponse: 0,
        recipients: [],
        tags: ['awareness'],
        schema_json: form.surveyJson,
        metadata: {
          isDirected: false,
        },
      },
    });
  });

  it('publishes a draft by patching survey status to open', async () => {
    mockApiFetch.mockResolvedValue({
      message: 'Survey published',
      survey: {
        form_id: 99,
        status: 'open',
      },
    });

    await updateSurveyStatus(99, 'open');

    expect(mockApiFetch).toHaveBeenCalledWith('/api/surveys/99/status', {
      method: 'PATCH',
      body: { status: 'open' },
    });
  });
});
