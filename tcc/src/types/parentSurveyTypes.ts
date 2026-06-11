import type { SurveyDesignSettings } from './design';

export interface ParentSurvey {
  id: string;
  token: string;
  name: string;
  description?: string;
  status: 'to_do' | 'completed';
  responseId?: string; // set after parent submits — used for "View Results" routing
  completedDate?: string;
  schoolLogo?: string | null;
  design?: SurveyDesignSettings;
}

export interface ParentSurveyStats {
  total: number;
  toDo: number;
  completed: number;
}
