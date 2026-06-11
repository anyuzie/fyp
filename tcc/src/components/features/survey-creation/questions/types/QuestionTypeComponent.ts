// tcc/src/types/QuestionTypeComponent.ts

import type { ComponentType } from 'react';
import type { QuestionKind } from '@/src/types/question';
import type { SurveyElement } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import type { SurveyDesignSettings } from '@/src/types/design';
import type { JsonValue } from '@/src/lib/api/types';
export type QuestionMode = 'edit' | 'preview' | 'answer';

export type QuestionTypeProps = {
  kind: QuestionKind;
  mode: QuestionMode;
  element: SurveyElement;
  onPatch: (patch: Partial<SurveyElement>) => void;

  // for answer mode
  value?: JsonValue;
  onChangeAnswer?: (value: JsonValue) => void;
  error?: string;
  showError?: boolean;

  design?: SurveyDesignSettings;
};

export type QuestionTypeComponent = ComponentType<QuestionTypeProps>;
