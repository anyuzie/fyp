import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ScaleEdit } from '@/src/components/features/survey-creation/questions/question-types/rating/Edit';

describe('ScaleEdit', () => {
  it('sets default scale values on first render', async () => {
    const onPatch = jest.fn();

    render(<ScaleEdit kind="scale" mode="edit" element={{ name: 'q1' }} onPatch={onPatch} />);

    await waitFor(() => {
      expect(onPatch).toHaveBeenCalledWith({
        rateMin: 1,
        rateMax: 5,
        rateStep: 1,
      });
    });
  });

  it('sanitizes invalid scale settings on blur', () => {
    const onPatch = jest.fn();

    render(
      <ScaleEdit
        kind="scale"
        mode="edit"
        element={{ name: 'q1', rateMin: 1, rateMax: 5, rateStep: 1 }}
        onPatch={onPatch}
      />,
    );

    fireEvent.change(screen.getByLabelText('Max'), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText('Step'), { target: { value: '5' } });
    fireEvent.blur(screen.getByLabelText('Step'));

    expect(onPatch).toHaveBeenLastCalledWith({
      rateMin: 1,
      rateMax: 3,
      rateStep: 2,
    });
  });
});
