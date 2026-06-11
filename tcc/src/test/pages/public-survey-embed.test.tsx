import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import SurveyEmbedPage from '@/src/app/(public)/surveys/[surveyId]/page';
import { createPublicSurveyResponse } from '@/src/lib/api/responses';
import { getPublicSurveyById } from '@/src/lib/api/surveys';
import {
  validateSection,
  validateAllSections,
} from '@/src/components/features/survey-creation/validation/SurveyValidator';

const postMessageMock = jest.fn();

jest.mock('next/navigation', () => ({
  useParams: () => ({ surveyId: '17' }),
}));

jest.mock('@/src/lib/api/surveys', () => ({
  getPublicSurveyById: jest.fn(),
}));

jest.mock('@/src/lib/api/responses', () => ({
  createPublicSurveyResponse: jest.fn(),
}));

jest.mock('@/src/components/features/survey-creation/validation/SurveyValidator', () => ({
  validateRequiredQuestion: jest.fn(() => ''),
  validateSection: jest.fn(() => ({})),
  validateAllSections: jest.fn(() => ({})),
  findFirstErrorSectionIndex: jest.fn(() => 0),
}));

jest.mock('@/src/components/features/survey-creation/parent-view/SurveyProgress', () => ({
  SurveyProgress: () => <div>Survey Progress</div>,
}));

jest.mock('@/src/components/features/survey-creation/parent-view/SurveyDetails', () => ({
  SurveyDetails: ({ title }: { title: string }) => <div>{title}</div>,
}));

jest.mock('@/src/components/features/survey-creation/parent-view/SurveySection', () => ({
  SurveySection: ({ section }: { section: { title: string } }) => <div>{section.title}</div>,
}));

jest.mock('@/src/components/features/survey-creation/parent-view/QuestionRenderer', () => ({
  QuestionRenderer: () => null,
}));

jest.mock('@/src/utils/designStyleMapper', () => ({
  mapDesignToContainerStyle: jest.fn(() => ({})),
  mapDesignToButtonStyle: jest.fn(() => ({})),
}));

describe('SurveyEmbedPage', () => {
  beforeEach(() => {
    (getPublicSurveyById as jest.Mock).mockReset();
    (createPublicSurveyResponse as jest.Mock).mockReset();
    (validateSection as jest.Mock).mockReset().mockReturnValue({});
    (validateAllSections as jest.Mock).mockReset().mockReturnValue({});
    postMessageMock.mockReset();

    Object.defineProperty(window, 'parent', {
      value: { postMessage: postMessageMock },
      configurable: true,
    });
  });

  it('submits a public survey with the numeric route form_id', async () => {
    (getPublicSurveyById as jest.Mock).mockResolvedValue({
      form_id: 17,
      title: 'Public Survey',
      description: 'Open to all',
      schema_json: {
        pages: [
          {
            name: 'page-1',
            title: 'Section 1',
            elements: [
              {
                name: 'q1',
                type: 'text',
                title: 'Question 1',
                isRequired: false,
              },
            ],
          },
        ],
      },
      school_logo: null,
    });

    (createPublicSurveyResponse as jest.Mock).mockResolvedValue({
      response_id: 900,
      created_at: '2026-04-05T10:00:00.000Z',
    });

    render(<SurveyEmbedPage />);

    expect(await screen.findByText('Public Survey')).toBeInTheDocument();

    const startButton = screen.getByRole('button', { name: 'Start' });
    expect(startButton).toBeEnabled();
    fireEvent.click(startButton);

    const submitButton = await screen.findByRole('button', { name: 'Submit Survey' });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createPublicSurveyResponse).toHaveBeenCalledWith({
        form_id: 17,
        responses: {},
      });
    });

    expect(postMessageMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'SURVEY_COMPLETED',
        surveyToken: '17',
        responseId: '900',
      }),
      '*',
    );
  });

  it('does not submit when validation fails', async () => {
    (getPublicSurveyById as jest.Mock).mockResolvedValue({
      form_id: 17,
      title: 'Required Survey',
      description: 'Has required question',
      schema_json: {
        pages: [
          {
            name: 'page-1',
            title: 'Section 1',
            elements: [
              {
                name: 'question_1',
                type: 'text',
                title: 'Required question',
                isRequired: true,
              },
            ],
          },
        ],
      },
      school_logo: null,
    });

    (validateAllSections as jest.Mock).mockReturnValue({
      question_1: 'This field is required',
    });

    render(<SurveyEmbedPage />);

    expect(await screen.findByText('Required Survey')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    const submitButton = await screen.findByRole('button', { name: 'Submit Survey' });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createPublicSurveyResponse).not.toHaveBeenCalled();
    });

    expect(screen.getByText('Section 1')).toBeInTheDocument();
  });
});
