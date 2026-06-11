import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SurveyList, type Survey } from '@/src/components/ui/surveyList';

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) =>
    React.createElement('img', { ...props, alt: props.alt }),
}));

jest.mock('@/src/lib/api/surveys', () => ({
  getSurveyById: jest.fn(),
}));

jest.mock('@/src/lib/api/responses', () => ({
  getSurveyResponses: jest.fn().mockResolvedValue([]),
}));

function makeSurvey(overrides: Partial<Survey> = {}): Survey {
  return {
    id: '1',
    name: 'Green Schools Survey',
    creationDate: '2026-04-05T00:00:00.000Z',
    tags: ['environment'],
    recipients: ['parent'],
    completedCount: 4,
    totalCount: 10,
    status: 'open',
    survey_type: 'AUTHENTICATED',
    ...overrides,
  };
}

describe('SurveyList', () => {
  it('shows Make Template for published surveys and calls the handler', async () => {
    const onMakeTemplate = jest.fn();
    const survey = makeSurvey({ status: 'ready' });

    render(<SurveyList surveys={[survey]} onMakeTemplate={onMakeTemplate} />);

    fireEvent.click(screen.getAllByRole('button')[1]);
    fireEvent.click(await screen.findByText('Make Template'));

    expect(onMakeTemplate).toHaveBeenCalledWith(survey);
  });

  it('does not show Make Template for draft surveys', async () => {
    const survey = makeSurvey({ status: 'draft' });

    render(<SurveyList surveys={[survey]} onMakeTemplate={jest.fn()} />);

    fireEvent.click(screen.getAllByRole('button')[1]);

    await waitFor(() => {
      expect(screen.queryByText('Make Template')).not.toBeInTheDocument();
    });
  });
});
