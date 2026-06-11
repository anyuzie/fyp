import { apiFetch } from './client';
import type { SurveyCreationForm } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/types';
import type { SurveyJson } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

function normalizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const tags = raw
    .map((t) => {
      if (typeof t === 'string') return t.trim();
      if (t && typeof t === 'object') {
        const obj = t as Record<string, unknown>;
        const label = typeof obj.label === 'string' ? obj.label : undefined;
        const name = typeof obj.name === 'string' ? obj.name : undefined;
        return String(label ?? name ?? '').trim();
      }
      return '';
    })
    .filter(Boolean);

  return [...new Set(tags)];
}

export type CreateSurveyPayload = {
  title: string;
  description: string;
  status: 'draft' | 'open';
  minResponse: number;
  recipients: number[];
  tags?: string[];
  schema_json: SurveyJson;
  metadata: {
    isDirected: boolean;
  };
};

export type Survey = {
  form_id: number;
  title: string;
  description: string;
  survey_type: 'AUTHENTICATED' | 'PUBLIC';
  status: 'draft' | 'open' | 'ready' | 'closed';
  minResponse: number;
  recipients: number[];
  tags?: string[];
  schema_json: SurveyJson;
  metadata: {
    isDirected: boolean;
  };
  school_logo?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type BackendSurvey = {
  form_id: number;
  share_token: string;
  title: string;
  description: string;
  source_template_id: number | null;
  survey_type: 'AUTHENTICATED' | 'PUBLIC';
  status: 'draft' | 'open' | 'ready' | 'closed';
  min_responses: number;
  metadata: Record<string, unknown>;
  tags?: string[];
  recipients?: Array<{
    school_id: number;
    school_name: string;
    logo_url: string | null;
  }>;
  taker_school?: {
    school_id: number;
    school_name: string;
    logo_url: string | null;
  };
  school_logo?: string | null;
  schema_json: {
    questions?: Array<{
      id: string;
      type: string;
      question: string;
      [key: string]: unknown;
    }>;
    pages?: Array<{
      name?: string;
      title?: string;
      elements?: Array<{
        name: string;
        title?: string;
        type?: string;
        kind?: string;
        [key: string]: unknown;
      }>;
      [key: string]: unknown;
    }>;
  };
  created_by: number;
  created_at: string;
  updated_at?: string;
  response_count?: number;
  is_starred?: boolean;
};

export type SurveySummary = Omit<BackendSurvey, 'schema_json'> & {
  schema_json?: never;
  has_responded?: boolean;
};

export type SurveyListItem = {
  id: string;
  name: string;
  creationDate: string;
  tags: string[];
  recipients: string[];
  completedCount: number;
  totalCount: number;
  status: 'draft' | 'open' | 'ready' | 'closed';
  survey_type: 'AUTHENTICATED' | 'PUBLIC';
  recipientLogos?: string[];
  isPinned?: boolean;
};

function normalizeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
}

export function mapBackendSurveyToSurveyListItem(
  survey: BackendSurvey | SurveySummary,
): SurveyListItem {
  const rawRecipients = Array.isArray(survey.recipients) ? survey.recipients : [];

  const recipients: string[] = [];
  const recipientLogos: string[] = [];

  for (const r of rawRecipients) {
    if (typeof r === 'string') {
      recipients.push(r);
    } else if (r && typeof r === 'object') {
      if ('school_name' in r) {
        recipients.push(String(r.school_name));
      } else {
        recipients.push(String(r));
      }
      if ('logo_url' in r) {
        const normalized = normalizeUrl(r.logo_url);
        if (normalized) recipientLogos.push(normalized);
      }
    }
  }

  return {
    id: String(survey.form_id),
    name: survey.title,
    creationDate: survey.created_at || new Date().toISOString(),
    tags: Array.isArray(survey.tags) ? survey.tags : [],
    recipients,
    recipientLogos,
    completedCount: survey.response_count ?? 0,
    totalCount: survey.min_responses || 0,
    status: survey.status,
    survey_type: survey.survey_type,
    isPinned: survey.is_starred || false,
  };
}

export async function createSurvey(payload: CreateSurveyPayload) {
  return apiFetch<{ newSurvey: { form_id: number }; link: string }>('/api/surveys', {
    method: 'POST',
    body: payload,
  });
}

export function createSurveyFromForm(form: SurveyCreationForm, status: 'draft' | 'open') {
  const payload: CreateSurveyPayload = {
    title: form.title.trim(),
    description: form.description.trim(),
    status,
    minResponse: form.minResponse === '' ? 0 : Number(form.minResponse),
    recipients: form.isDirected ? form.recipients.map((r) => Number(r.id)) : [],
    tags: normalizeTags(form.tags),
    schema_json: form.surveyJson,
    metadata: {
      isDirected: form.isDirected,
    },
  };

  return createSurvey(payload);
}

export async function getAllSurveys() {
  return apiFetch<SurveySummary[]>('/api/surveys', {
    method: 'GET',
  });
}

export async function getSurveyById(id: number) {
  return apiFetch<BackendSurvey>(`/api/surveys/${id}`, {
    method: 'GET',
  });
}

export async function getSurveyByToken(token: string) {
  return apiFetch<BackendSurvey>(`/surveys/token/${token}`, {
    method: 'GET',
  });
}

export async function getParentSurveys() {
  return apiFetch<SurveySummary[]>('/surveys/parent', {
    method: 'GET',
  });
}

// ── Insights config types (shared with admin builder + thank-you screen) ──────

export type MetricType = 'total_volume' | 'avg_scale' | 'pct_choice' | 'option_count';

export interface MetricConfig {
  id: string;
  type: MetricType;
  label: string;
  questionName?: string;
  choiceValue?: string; // legacy single-value
  choiceValues?: string[]; // multi-select (takes precedence)
  unit?: string;
  suffix?: string;
}

export interface InsightsConfig {
  metrics: MetricConfig[];
}

export async function saveInsightsConfig(
  formId: number,
  config: InsightsConfig,
  existingMetadata: Record<string, unknown>,
) {
  return apiFetch<BackendSurvey>(`/api/surveys/${formId}`, {
    method: 'PUT',
    body: { metadata: { ...existingMetadata, insights_config: config } },
  });
}

export type UpdateSurveyPayload = Partial<
  Omit<CreateSurveyPayload, 'status'> & {
    schema_json: SurveyJson;
  }
>;

export async function updateSurvey(id: number, payload: UpdateSurveyPayload) {
  return apiFetch<BackendSurvey>(`/api/surveys/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function updateSurveyStatus(id: number, status: 'open' | 'closed') {
  return apiFetch<{ survey: BackendSurvey; message: string }>(`/api/surveys/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });
}

export async function deleteSurvey(id: number) {
  return apiFetch<{ message: string }>(`/api/surveys/${id}`, {
    method: 'DELETE',
  });
}

// Optional: Get surveys by status (if you uncomment the backend route)
// export async function getSurveysByStatus(status: 'draft' | 'open' | 'closed') {
//   return apiFetch<{ surveys: Survey[] }>(`/api/surveys/status/${status}`, {
//     method: 'GET',
//   });
// }

// Get public surveys
export async function getPublicSurveys() {
  return apiFetch<SurveySummary[]>('/api/surveys/public', {
    method: 'GET',
  });
}

export async function getPublicSurveyById(id: number) {
  return apiFetch<Survey>(`/api/surveys/public/${id}`, {
    method: 'GET',
  });
}

export async function getStarredSurvey() {
  return apiFetch<BackendSurvey>('/api/surveys/public/starred', {
    method: 'GET',
  });
}

export async function pinSurvey(id: number, action: 'pin' | 'unpin') {
  return apiFetch<{ message: string }>(`/api/surveys/${id}/star`, {
    method: 'PUT',
    body: { action },
  });
}

export type OptInRecord = {
  opt_in_id: number;
  survey_id: number | null;
  response_id: string | null;
  name: string;
  email: string;
  created_at: string;
};

export async function getOptIns() {
  return apiFetch<OptInRecord[]>('/api/sustainability/opt-ins', {
    method: 'GET',
  });
}
