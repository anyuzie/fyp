/**
 * Strict messaging contract for Survey Iframe <-> Host communication.
 */
export type SurveyMessage =
  | { type: 'SURVEY_READY'; surveyToken: string }
  | {
      type: 'SURVEY_COMPLETED';
      surveyToken: string;
      responseId: string;
      completedAt: string;
    }
  | { type: 'SURVEY_HEIGHT'; surveyToken: string; height: number };

/**
 * Props for the Survey Host Container.
 */
export type SurveyContainerProps = {
  surveyToken: string;
  allowedOrigins: string[]; // include same-origin in dev/prod
  optInSubmitUrl?: string;
  submitOptIn?: (data: {
    surveyToken: string;
    responseId: string;
    name: string;
    email: string;
  }) => Promise<void>;

  /** Called when the survey is successfully completed by the user */
  onSurveyCompleted?: () => void;

  // Iframe specific
  iframeTitle?: string;
  sandbox?: string;
  allow?: string;
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
};
