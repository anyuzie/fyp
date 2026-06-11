import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import SurveyTakingPage from '@/src/app/(authed)/parent/surveytaking/[surveyId]/page';
import { getSurveyById, getSurveyByToken } from '@/src/lib/api/surveys';
import { createSurveyResponse } from '@/src/lib/api/responses';

const pushMock = jest.fn();

jest.mock('next/navigation', () => ({
  useParams: () => ({ surveyId: 'ST-parent-token' }),
  useRouter: () => ({ push: pushMock }),
}));

jest.mock('@/src/lib/api/surveys', () => ({
  getSurveyById: jest.fn(),
  getSurveyByToken: jest.fn(),
}));

jest.mock('@/src/lib/api/responses', () => ({
  createSurveyResponse: jest.fn(),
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
}));

describe('SurveyTakingPage', () => {
  beforeEach(() => {
    pushMock.mockReset();
    (getSurveyById as jest.Mock).mockReset();
    (getSurveyByToken as jest.Mock).mockReset();
    (createSurveyResponse as jest.Mock).mockReset();
  });

  it('submits the loaded backend form_id instead of coercing the route token', async () => {
    (getSurveyByToken as jest.Mock).mockResolvedValue({
      form_id: 55,
      title: 'Parent Survey',
      description: 'A survey for parents',
      created_at: '2026-04-05T00:00:00.000Z',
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
      recipients: [],
      taker_school: null,
    });
    (createSurveyResponse as jest.Mock).mockResolvedValue({
      response_id: 1001,
    });

    render(<SurveyTakingPage />);

    expect(await screen.findByText('Parent Survey')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Start Survey' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit Survey' }));

    await waitFor(() => {
      expect(createSurveyResponse).toHaveBeenCalledWith({
        form_id: 55,
        responses: {},
      });
    });

    expect(pushMock).toHaveBeenCalledWith('/parent/surveys');
    expect(getSurveyById).not.toHaveBeenCalled();
  });
});
