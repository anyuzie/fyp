// src/app/(authed)/admin/survey-toolkit/survey-creation/model/defaults.ts
import type { SurveyCreationForm } from './types';

export const SURVEY_CREATION_DEFAULTS: SurveyCreationForm = {
  title: '',
  description: '',
  isDirected: true,
  recipients: [],
  minResponse: 30,
  tags: [],

  surveyJson: {
    pages: [
      {
        name: crypto.randomUUID(),
        title: 'Section 1',
        description: '',
        infoOnly: false,
        elements: [],
      },
    ],
  },

  sections: [],
} as const;
