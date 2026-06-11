import { fireEvent, render, screen } from '@testing-library/react';
import { ChoicesPreview } from '@/src/components/features/survey-creation/questions/question-types/choices/Preview';
import { NumberPreview } from '@/src/components/features/survey-creation/questions/question-types/number/Preview';
import { ScalePreview } from '@/src/components/features/survey-creation/questions/question-types/rating/Preview';
import { DatePreview } from '@/src/components/features/survey-creation/questions/question-types/date/Preview';
import { MatrixPreview } from '@/src/components/features/survey-creation/questions/question-types/matrix/Preview';
import { TextPreview } from '@/src/components/features/survey-creation/questions/question-types/text/Preview';

describe('question type previews', () => {
  it('renders choices preview with an enabled Other text field when selected', () => {
    render(
      <ChoicesPreview
        kind="single_choice"
        mode="preview"
        element={{
          name: 'q1',
          choices: [
            { value: 'bus', text: 'Bus' },
            { value: 'other', text: 'Other', isOther: true },
          ],
          otherPlaceholder: 'Please specify',
        }}
        onPatch={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('radio', { name: /Other/i }));

    expect(screen.getByPlaceholderText('Please specify')).toBeEnabled();
  });

  it('renders number preview with the configured unit adornment', () => {
    render(
      <NumberPreview
        kind="number"
        mode="preview"
        element={{ name: 'q1', unit: 'kg', numberPlaceholder: '0' }}
        onPatch={jest.fn()}
      />,
    );

    expect(screen.getByText('kg')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('0')).toBeInTheDocument();
  });

  it('renders scale preview and updates the selected chip when an option is clicked', () => {
    render(
      <ScalePreview
        kind="scale"
        mode="preview"
        element={{ name: 'q1', rateMin: 1, rateMax: 5, rateStep: 1 }}
        onPatch={jest.fn()}
      />,
    );

    fireEvent.click(screen.getAllByRole('radio')[2]);

    expect(screen.getByText('Selected: 3')).toBeInTheDocument();
  });

  it('renders date preview with min and max constraints', () => {
    render(
      <DatePreview
        kind="date"
        mode="preview"
        element={{ name: 'q1', min: '2026-01-01', max: '2026-12-31' }}
        onPatch={jest.fn()}
      />,
    );

    const input = screen.getByDisplayValue('') as HTMLInputElement;
    expect(input).toHaveAttribute('min', '2026-01-01');
    expect(input).toHaveAttribute('max', '2026-12-31');
  });

  it('renders matrix preview and allows selecting a matrix cell', () => {
    render(
      <MatrixPreview
        kind="matrix"
        mode="preview"
        element={{
          name: 'q1',
          rows: [
            { value: 'r1', text: 'Row 1' },
            { value: 'r2', text: 'Row 2' },
          ],
          columns: [
            { value: 'c1', text: 'Option 1' },
            { value: 'c2', text: 'Option 2' },
          ],
        }}
        onPatch={jest.fn()}
      />,
    );

    const radios = screen.getAllByRole('radio');
    fireEvent.click(radios[1]);

    expect(radios[1]).toBeChecked();
  });

  it('renders long text preview as a multiline field', () => {
    render(
      <TextPreview
        kind="long_text"
        mode="preview"
        element={{ name: 'q1', rows: 4 }}
        onPatch={jest.fn()}
      />,
    );

    expect(screen.getByPlaceholderText('Your answer').tagName).toBe('TEXTAREA');
  });
});
