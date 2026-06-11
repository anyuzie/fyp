import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QuestionLogic } from '@/src/components/features/survey-creation/questions/QuestionLogic';

const surveyJson = {
  pages: [
    {
      name: 'page-1',
      title: 'Page 1',
      elements: [
        {
          name: 'school_level',
          kind: 'single_choice',
          title: 'School level',
          choices: [
            { value: 'primary', text: 'Primary' },
            { value: 'secondary', text: 'Secondary' },
          ],
        },
        {
          name: 'child_count',
          kind: 'single_choice',
          title: 'How many children?',
          choices: [
            { value: 'one', text: 'One' },
            { value: 'two', text: 'Two' },
          ],
        },
        {
          name: 'transport_mode',
          kind: 'single_choice',
          title: 'Transport mode',
          choices: [
            { value: 'bus', text: 'Bus' },
            { value: 'walk', text: 'Walk' },
          ],
        },
      ],
    },
  ],
};

describe('QuestionLogic', () => {
  it('enables conditional logic and patches the first available condition', () => {
    const onPatch = jest.fn();

    render(
      <QuestionLogic
        element={{
          name: 'transport_mode',
          title: 'Transport mode',
        }}
        surveyJson={surveyJson}
        onPatch={onPatch}
      />,
    );

    fireEvent.click(screen.getByLabelText('Conditional Question'));

    expect(onPatch).toHaveBeenCalledWith({
      visibleIf: "{school_level} = 'primary'",
    });
  });

  it('reports interaction state while a select menu is open', async () => {
    const onPatch = jest.fn();
    const onInteractionChange = jest.fn();

    render(
      <QuestionLogic
        element={{
          name: 'transport_mode',
          title: 'Transport mode',
          visibleIf: "{school_level} = 'primary'",
        }}
        surveyJson={surveyJson}
        onPatch={onPatch}
        onInteractionChange={onInteractionChange}
      />,
    );

    fireEvent.mouseDown(screen.getAllByRole('combobox')[0]);

    await waitFor(() => {
      expect(onInteractionChange).toHaveBeenCalledWith(true);
    });
  });
});
