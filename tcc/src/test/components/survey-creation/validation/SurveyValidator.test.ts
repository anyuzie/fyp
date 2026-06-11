import {
  findFirstErrorSectionIndex,
  validateAllSections,
  validateRequiredQuestion,
  validateSection,
} from '@/src/components/features/survey-creation/validation/SurveyValidator';
import type {
  SurveyElement,
  SurveySectionData,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

function makeElement(overrides: Partial<SurveyElement> = {}): SurveyElement {
  return {
    name: 'q1',
    kind: 'short_text',
    title: 'Question',
    isRequired: true,
    ...overrides,
  };
}

describe('SurveyValidator', () => {
  describe('validateRequiredQuestion', () => {
    it('validates required short text questions', () => {
      const element = makeElement({ kind: 'short_text' });

      expect(validateRequiredQuestion(element, '')).toBe('This question is required.');
      expect(validateRequiredQuestion(element, '  ')).toBe('This question is required.');
      expect(validateRequiredQuestion(element, 'hello')).toBeNull();
    });

    it('validates required long text questions', () => {
      const element = makeElement({ kind: 'long_text' });

      expect(validateRequiredQuestion(element, '')).toBe('This question is required.');
      expect(validateRequiredQuestion(element, '   ')).toBe('This question is required.');
      expect(validateRequiredQuestion(element, 'some longer response')).toBeNull();
    });

    it('validates required single choice questions', () => {
      const element = makeElement({ kind: 'single_choice' });

      expect(validateRequiredQuestion(element, '')).toBe('Please select an option.');
      expect(validateRequiredQuestion(element, { value: '' })).toBe('Please select an option.');
      expect(validateRequiredQuestion(element, { value: 'option-a' })).toBeNull();
      expect(validateRequiredQuestion(element, 'option-a')).toBeNull();
    });

    it('validates required multi-select questions', () => {
      const element = makeElement({ kind: 'multi_select' });

      expect(validateRequiredQuestion(element, [])).toBe('Please select at least one option.');
      expect(validateRequiredQuestion(element, { values: [] })).toBe(
        'Please select at least one option.',
      );
      expect(validateRequiredQuestion(element, ['option-a'])).toBeNull();
      expect(validateRequiredQuestion(element, { values: ['option-a'] })).toBeNull();
    });

    it('validates required date questions', () => {
      const element = makeElement({ kind: 'date' });

      expect(validateRequiredQuestion(element, null)).toBe('Please choose a date.');
      expect(validateRequiredQuestion(element, '')).toBe('Please choose a date.');
      expect(validateRequiredQuestion(element, '   ')).toBe('Please choose a date.');
      expect(validateRequiredQuestion(element, '2026-04-10')).toBeNull();
    });

    it('validates required number questions', () => {
      const element = makeElement({ kind: 'number' });

      expect(validateRequiredQuestion(element, null)).toBe('This field is required.');
      expect(validateRequiredQuestion(element, '12' as never)).toBe('Invalid number.');
      expect(validateRequiredQuestion(element, Number.NaN)).toBe('Invalid number.');
      expect(validateRequiredQuestion(element, 0)).toBeNull();
      expect(validateRequiredQuestion(element, 12)).toBeNull();
    });

    it('validates required scale questions', () => {
      const element = makeElement({ kind: 'scale' });

      expect(validateRequiredQuestion(element, null)).toBe('Please select a rating.');
      expect(validateRequiredQuestion(element, '3' as never)).toBe('Invalid rating.');
      expect(validateRequiredQuestion(element, Number.NaN)).toBe('Invalid rating.');
      expect(validateRequiredQuestion(element, 1)).toBeNull();
      expect(validateRequiredQuestion(element, 5)).toBeNull();
    });

    it('validates required matrix questions with string rows', () => {
      const element = makeElement({
        kind: 'matrix',
        rows: ['row1', 'row2'],
      });

      expect(validateRequiredQuestion(element, null)).toBe('Please complete this question.');
      expect(validateRequiredQuestion(element, {})).toBe('Please complete this question.');
      expect(validateRequiredQuestion(element, { row1: 'yes', row2: '' })).toBe(
        'Please complete this question.',
      );
      expect(validateRequiredQuestion(element, { row1: 'yes', row2: 'no' })).toBeNull();
    });

    it('validates required matrix questions with object rows', () => {
      const element = makeElement({
        kind: 'matrix',
        rows: [
          { value: 'row1', text: 'Row 1' },
          { value: 'row2', text: 'Row 2' },
        ],
      });

      expect(validateRequiredQuestion(element, { row1: 'a' })).toBe(
        'Please complete this question.',
      );
      expect(validateRequiredQuestion(element, { row1: 'a', row2: 'b' })).toBeNull();
    });

    it('does not validate non-required questions', () => {
      const element = makeElement({
        kind: 'short_text',
        isRequired: false,
      });

      expect(validateRequiredQuestion(element, '')).toBeNull();
      expect(validateRequiredQuestion(element, null)).toBeNull();
    });

    it('does not validate card questions even if marked required', () => {
      const element = makeElement({
        kind: 'card',
        isRequired: true,
      });

      expect(validateRequiredQuestion(element, null)).toBeNull();
      expect(validateRequiredQuestion(element, '')).toBeNull();
    });
  });

  describe('validateSection / validateAllSections / findFirstErrorSectionIndex', () => {
    it('collects section and cross-section errors and finds the first section with an error', () => {
      const sections: SurveySectionData[] = [
        {
          id: 'section-1',
          title: 'Section 1',
          elements: [makeElement({ name: 'q1', kind: 'short_text' })],
        },
        {
          id: 'section-2',
          title: 'Section 2',
          elements: [makeElement({ name: 'q2', kind: 'single_choice' })],
        },
      ];

      const sectionErrors = validateSection(sections[0], { q1: '' });
      const allErrors = validateAllSections(sections, { q1: '', q2: '' });

      expect(sectionErrors).toEqual({ q1: 'This question is required.' });
      expect(allErrors).toEqual({
        q1: 'This question is required.',
        q2: 'Please select an option.',
      });
      expect(findFirstErrorSectionIndex(sections, allErrors)).toBe(0);
    });

    it('ignores card elements during section validation', () => {
      const sections: SurveySectionData[] = [
        {
          id: 'section-1',
          title: 'Section 1',
          elements: [
            makeElement({ name: 'card1', kind: 'card', isRequired: true }),
            makeElement({ name: 'q1', kind: 'short_text', isRequired: true }),
          ],
        },
      ];

      const errors = validateSection(sections[0], { card1: '', q1: '' });

      expect(errors).toEqual({ q1: 'This question is required.' });
    });

    it('returns -1 when no sections contain errors', () => {
      const sections: SurveySectionData[] = [
        {
          id: 'section-1',
          title: 'Section 1',
          elements: [makeElement({ name: 'q1', kind: 'short_text' })],
        },
      ];

      expect(findFirstErrorSectionIndex(sections, {})).toBe(-1);
    });
  });
});
