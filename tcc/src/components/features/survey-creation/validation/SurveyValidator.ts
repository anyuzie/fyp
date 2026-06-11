import type { JsonValue } from '@/src/lib/api/types';
import type {
  SurveyElement,
  SurveySectionData,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

function hasNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

function getSingleChoiceValue(v: JsonValue): string {
  if (typeof v === 'string') return v;

  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const value = (v as { value?: unknown }).value;
    return typeof value === 'string' ? value : '';
  }

  return '';
}

function getMultiChoiceValues(v: JsonValue): string[] {
  if (Array.isArray(v)) {
    return v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0);
  }

  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const values = (v as { values?: unknown }).values;
    if (Array.isArray(values)) {
      return values.filter((x): x is string => typeof x === 'string' && x.trim().length > 0);
    }
  }

  return [];
}

export function validateRequiredQuestion(element: SurveyElement, v: JsonValue): string | null {
  const required = element.kind !== 'card' && element.isRequired === true;
  if (!required) return null;

  switch (element.kind) {
    case 'short_text':
    case 'long_text': {
      if (v == null) return 'This question is required.';
      if (!hasNonEmptyString(v)) return 'This question is required.';
      return null;
    }

    case 'single_choice': {
      const selected = getSingleChoiceValue(v);
      if (!selected) return 'Please select an option.';
      return null;
    }

    case 'multi_select': {
      const selected = getMultiChoiceValues(v);
      if (selected.length === 0) return 'Please select at least one option.';
      return null;
    }

    case 'date': {
      if (v == null) return 'Please choose a date.';
      if (!hasNonEmptyString(v)) return 'Please choose a date.';
      return null;
    }

    case 'number': {
      if (v == null) return 'This field is required.';
      if (typeof v !== 'number') return 'Invalid number.';
      if (Number.isNaN(v)) return 'Invalid number.';
      return null;
    }

    case 'scale': {
      if (v == null) return 'Please select a rating.';
      if (typeof v !== 'number') return 'Invalid rating.';
      if (Number.isNaN(v)) return 'Invalid rating.';
      return null;
    }

    case 'matrix': {
      if (!v || typeof v !== 'object' || Array.isArray(v)) {
        return 'Please complete this question.';
      }

      const rows = Array.isArray(element.rows) ? element.rows : [];
      const answerObj = v as Record<string, unknown>;

      for (const row of rows) {
        const rowKey = typeof row === 'string' ? row : row.value;
        const selected = answerObj[rowKey];
        if (!hasNonEmptyString(selected)) {
          return 'Please complete this question.';
        }
      }

      return null;
    }

    default:
      return null;
  }
}

export function validateSection(section: SurveySectionData, answers: Record<string, JsonValue>) {
  const nextErrors: Record<string, string> = {};
  const elements = Array.isArray(section.elements) ? section.elements : [];

  for (const element of elements) {
    const key = element.name;
    const msg = validateRequiredQuestion(element, answers[key]);
    if (msg) nextErrors[key] = msg;
  }

  return nextErrors;
}

export function validateAllSections(
  sections: SurveySectionData[],
  answers: Record<string, JsonValue>,
) {
  const nextErrors: Record<string, string> = {};
  sections.forEach((section) => Object.assign(nextErrors, validateSection(section, answers)));
  return nextErrors;
}

export function findFirstErrorSectionIndex(
  sections: SurveySectionData[],
  errors: Record<string, string>,
) {
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    if (!section) continue;

    const elements = section.elements ?? [];
    const hasError = elements.some((element) => Boolean(errors[element.name]));
    if (hasError) return i;
  }

  return -1;
}
