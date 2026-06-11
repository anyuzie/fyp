import { render, screen } from '@testing-library/react';

jest.mock('@/src/components/features/survey-creation/questions/question-types/choices', () => ({
  ChoicesQuestion: () => <div>Choices Question</div>,
}));

jest.mock('@/src/components/features/survey-creation/questions/question-types/rating', () => ({
  RatingQuestion: () => <div>Rating Question</div>,
}));

jest.mock('@/src/components/features/survey-creation/questions/question-types/text', () => ({
  TextQuestion: () => <div>Text Question</div>,
}));

jest.mock('@/src/components/features/survey-creation/questions/question-types/number', () => ({
  NumberQuestion: () => <div>Number Question</div>,
}));

jest.mock('@/src/components/features/survey-creation/questions/question-types/date', () => ({
  DateQuestion: () => <div>Date Question</div>,
}));

jest.mock('@/src/components/features/survey-creation/questions/question-types/matrix', () => ({
  MatrixQuestion: () => <div>Matrix Question</div>,
}));

jest.mock('@/src/components/features/survey-creation/questions/question-types/card', () => ({
  CardSection: () => <div>Card Section</div>,
}));

import { QuestionTypeRenderer } from '@/src/components/features/survey-creation/questions/QuestionTypeRenderer';

const baseProps = {
  mode: 'edit' as const,
  element: { name: 'question_1', title: 'Question 1' },
  onPatch: jest.fn(),
};

describe('QuestionTypeRenderer', () => {
  it('renders the text question component for short_text kinds', () => {
    render(<QuestionTypeRenderer {...baseProps} kind="short_text" />);
    expect(screen.getByText('Text Question')).toBeInTheDocument();
  });

  it('renders the choices question component for single_choice kinds', () => {
    render(<QuestionTypeRenderer {...baseProps} kind="single_choice" />);
    expect(screen.getByText('Choices Question')).toBeInTheDocument();
  });

  it('renders the card section component for card kinds', () => {
    render(<QuestionTypeRenderer {...baseProps} kind="card" />);
    expect(screen.getByText('Card Section')).toBeInTheDocument();
  });
});
