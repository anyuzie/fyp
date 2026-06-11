import { render, waitFor } from '@testing-library/react';
import { TextEdit } from '@/src/components/features/survey-creation/questions/question-types/text/Edit';

describe('TextEdit', () => {
  it('initializes short text questions with text defaults', async () => {
    const onPatch = jest.fn();

    render(
      <TextEdit
        kind="short_text"
        mode="edit"
        element={{ name: 'q1', title: 'Short text question' }}
        onPatch={onPatch}
      />,
    );

    await waitFor(() => {
      expect(onPatch).toHaveBeenCalledWith({
        type: 'text',
        inputType: 'text',
        maxLength: 1000,
      });
    });
  });

  it('initializes long text questions with comment defaults', async () => {
    const onPatch = jest.fn();

    render(
      <TextEdit
        kind="long_text"
        mode="edit"
        element={{ name: 'q1', title: 'Long text question' }}
        onPatch={onPatch}
      />,
    );

    await waitFor(() => {
      expect(onPatch).toHaveBeenCalledWith({
        type: 'comment',
        rows: 3,
        maxLength: 3000,
        autoGrow: true,
      });
    });
  });

  it('initializes card sections as html and not required', async () => {
    const onPatch = jest.fn();

    render(<TextEdit kind="card" mode="edit" element={{ name: 'q1' }} onPatch={onPatch} />);

    await waitFor(() => {
      expect(onPatch).toHaveBeenCalledWith({
        type: 'html',
        displayVariant: 'card',
        isRequired: false,
      });
    });
  });
});
