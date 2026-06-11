// src/survey-creation/model/validation.ts
import type { SurveyCreationForm, SurveyCreationErrors } from './types';
import { isContentCardElement, isContentCardValid } from './surveyJson';

export function validateSurveyDetails(form: SurveyCreationForm): SurveyCreationErrors {
  const errors: SurveyCreationErrors = {};

  const title = form.title.trim();
  if (!title) errors.title = 'Survey title is required.';

  const desc = form.description.trim();
  if (!desc) errors.description = 'Description is required.';

  if (form.isDirected && form.recipients.length === 0) {
    errors.recipients = 'Please select at least 1 school.';
  }

  const n = Number(form.minResponse);
  if (form.minResponse === '' || Number.isNaN(n))
    errors.minResponse = 'Minimum responses is required.';
  else if (!Number.isInteger(n)) errors.minResponse = 'Must be a whole number.';
  else if (n < 1) errors.minResponse = 'Must be at least 1.';

  return errors;
}

export function validateSurveyQuestions(form: SurveyCreationForm): string | null {
  const pages = form.surveyJson?.pages || [];

  // Check if there are any sections/pages
  if (pages.length === 0) {
    return 'Survey must have at least one section.';
  }

  // Check if there are any questions/elements across all pages
  const totalQuestions = pages.reduce(
    (acc, page) =>
      acc + (page.elements?.filter((element) => !isContentCardElement(element)).length || 0),
    0,
  );

  if (totalQuestions === 0) {
    return 'Survey must have at least one question.';
  }

  if (getInvalidQuestionTitleNames(form).length > 0) {
    return 'Each question must include a title.';
  }

  for (const page of pages) {
    for (const element of page.elements ?? []) {
      if (isContentCardElement(element) && !isContentCardValid(element)) {
        return 'Each text card must include at least a title or a paragraph.';
      }
    }
  }

  return null;
}

export function getInvalidQuestionTitleNames(form: SurveyCreationForm): string[] {
  const pages = form.surveyJson?.pages || [];

  return pages.flatMap((page) =>
    (page.elements ?? [])
      .filter((element) => !isContentCardElement(element) && !element.title?.trim())
      .map((element) => element.name)
      .filter((name): name is string => Boolean(name)),
  );
}
