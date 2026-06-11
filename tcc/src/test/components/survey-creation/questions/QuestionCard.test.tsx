import { fireEvent, render, screen } from '@testing-library/react';
import { QuestionCard } from '@/src/components/features/survey-creation/questions/QuestionCard';

jest.mock('@/src/components/features/survey-creation/questions/QuestionTypeRenderer', () => ({
  QuestionTypeRenderer: () => <div>Question Type Renderer</div>,
}));

jest.mock('@/src/components/features/survey-creation/questions/QuestionHeader', () => ({
  QuestionHeader: ({ title, onExitEdit }: { title: string; onExitEdit: () => void }) => (
    <div>
      <div>{title}</div>
      <button onClick={onExitEdit}>Exit Edit</button>
    </div>
  ),
}));

jest.mock('@/src/components/features/survey-creation/questions/QuestionSettingsBar', () => ({
  QuestionSettingsBar: () => <div>Settings Bar</div>,
}));

jest.mock('@/src/components/features/survey-creation/questions/QuestionLogic', () => ({
  QuestionLogic: () => <div>Question Logic</div>,
}));

describe('QuestionCard', () => {
  it('shows the required toggle in edit mode and patches isRequired', () => {
    const onPatch = jest.fn();

    render(
      <QuestionCard
        index={1}
        pageName="page-1"
        element={{
          name: 'question_1',
          title: 'How do you travel?',
          kind: 'single_choice',
          isRequired: false,
        }}
        surveyJson={{ pages: [{ name: 'page-1', elements: [] }] }}
        startInEdit
        onPatch={onPatch}
        onRemove={jest.fn()}
        onChangeKind={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByLabelText('Required'));

    expect(onPatch).toHaveBeenCalledWith('question_1', { isRequired: true });
    expect(screen.getByText('Question Logic')).toBeInTheDocument();
  });

  it('stays in edit mode when exit is blocked by missing title', () => {
    render(
      <QuestionCard
        index={1}
        pageName="page-1"
        element={{
          name: 'question_1',
          title: '',
          kind: 'short_text',
          isRequired: false,
        }}
        surveyJson={{ pages: [{ name: 'page-1', elements: [] }] }}
        startInEdit
        onPatch={jest.fn()}
        onRemove={jest.fn()}
        onChangeKind={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Exit Edit' }));

    expect(screen.getByText('Settings Bar')).toBeInTheDocument();
  });
});
