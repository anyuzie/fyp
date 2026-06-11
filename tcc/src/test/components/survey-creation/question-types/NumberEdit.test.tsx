import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NumberEdit } from '@/src/components/features/survey-creation/questions/question-types/number/Edit';

describe('NumberEdit', () => {
  it('initializes number questions with numeric input defaults', async () => {
    const onPatch = jest.fn();

    render(
      <NumberEdit
        kind="number"
        mode="edit"
        element={{ name: 'q1', title: 'Count' }}
        onPatch={onPatch}
      />,
    );

    await waitFor(() => {
      expect(onPatch).toHaveBeenCalledWith({
        type: 'text',
        inputType: 'number',
      });
    });
  });

  it('patches the unit when the admin edits the unit field', () => {
    const onPatch = jest.fn();

    render(
      <NumberEdit
        kind="number"
        mode="edit"
        element={{ name: 'q1', title: 'Count', unit: '' }}
        onPatch={onPatch}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText('e.g. kg, $, hrs'), {
      target: { value: 'kg' },
    });

    expect(onPatch).toHaveBeenCalledWith({ unit: 'kg' });
  });
});
