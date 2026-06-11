import { fireEvent, render, screen } from '@testing-library/react';
import { ChoicesEdit } from '@/src/components/features/survey-creation/questions/question-types/choices/Edit';

describe('ChoicesEdit', () => {
  it('adds a new choice when the add choice button is clicked', () => {
    const onPatch = jest.fn();

    render(
      <ChoicesEdit
        kind="single_choice"
        mode="edit"
        element={{
          name: 'q1',
          choices: [
            { value: 'Option 1', text: 'Option 1' },
            { value: 'Option 2', text: 'Option 2' },
          ],
        }}
        onPatch={onPatch}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add choice' }));

    expect(onPatch).toHaveBeenCalledWith({
      choices: [
        { value: 'Option 1', text: 'Option 1' },
        { value: 'Option 2', text: 'Option 2' },
        { value: 'Option 3', text: 'Option 3' },
      ],
    });
  });

  it('adds an Other option with a placeholder', () => {
    const onPatch = jest.fn();

    render(
      <ChoicesEdit
        kind="multi_select"
        mode="edit"
        element={{ name: 'q1', choices: [{ value: 'Bus', text: 'Bus' }] }}
        onPatch={onPatch}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Add .*Other/i }));

    expect(onPatch).toHaveBeenCalledWith({
      choices: [
        { value: 'Bus', text: 'Bus' },
        { value: 'other', text: 'Other', isOther: true },
      ],
      otherPlaceholder: 'Please specify',
    });
  });
});
