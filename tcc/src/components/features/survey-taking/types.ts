import type { JsonObject, JsonValue } from '@/src/lib/api/types';
import type { SurveyDesignSettings } from '@/src/types/design';
import type { SurveySectionData } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

export type SurveyRunnerData = {
  formId: number;
  surveyIdToken?: string;
  title: string;
  description: string;
  sections: SurveySectionData[];
  logoUrl?: string | null;
  design?: SurveyDesignSettings;
};

export type SurveyRunnerSubmitPayload = {
  form_id: number;
  responses: JsonObject;
};

export type SurveyRunnerProps = {
  data: SurveyRunnerData;
  onSubmit: (payload: SurveyRunnerSubmitPayload) => Promise<unknown>;
  onSubmitted?: (responses?: JsonObject) => void;
  startLabel?: string;
  nextLabel?: string;
  submitLabel?: string;
  backgroundMode?: 'surface' | 'transparent';
  initialAnswers?: Record<string, JsonValue>;
  successView?: React.ReactNode;
};
