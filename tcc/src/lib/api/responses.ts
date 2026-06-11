import { apiFetch } from './client';
import type {
  SurveyResponseWithUser,
  CreateSurveyResponsePayload,
  SurveyResponseRow,
} from './types';

/**
 * Get all responses for a specific survey
 */
export async function getSurveyResponses(formId: number): Promise<SurveyResponseWithUser[]> {
  return apiFetch<SurveyResponseWithUser[]>(`/api/responses/form/${formId}`, {
    method: 'GET',
  });
}

/**
 * Get all responses for a public survey
 */
export async function getPublicSurveyResponses(formId: number): Promise<SurveyResponseRow[]> {
  return apiFetch<SurveyResponseRow[]>(`/api/responses/public/form/${formId}`, {
    method: 'GET',
  });
}

/**
 * Get a specific response by ID
 */
export async function getSurveyResponseById(responseId: number): Promise<SurveyResponseWithUser> {
  return apiFetch<SurveyResponseWithUser>(`/api/responses/${responseId}`, {
    method: 'GET',
  });
}

/**
 * Create a new survey response
 */
export async function createSurveyResponse(
  payload: CreateSurveyResponsePayload,
): Promise<SurveyResponseRow> {
  return apiFetch<SurveyResponseRow>('/responses', {
    method: 'POST',
    body: payload,
  });
}

/**
 * Create a new public survey response
 */
export async function createPublicSurveyResponse(
  payload: CreateSurveyResponsePayload,
): Promise<SurveyResponseRow> {
  return apiFetch<SurveyResponseRow>('/responses/public', {
    method: 'POST',
    body: payload,
  });
}

/**
 * Delete a survey response (admin only)
 */
export async function deleteSurveyResponse(responseId: number): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/api/responses/${responseId}`, {
    method: 'DELETE',
  });
}

/**
 * Delete multiple responses by ID (admin only)
 */
export async function deleteSurveyResponses(ids: number[]): Promise<{ deleted: number }> {
  return apiFetch<{ deleted: number }>('/api/responses/bulk', {
    method: 'DELETE',
    body: { ids },
  });
}

/**
 * Delete all responses for a survey (admin only)
 */
export async function deleteAllSurveyResponses(formId: number): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/api/responses/form/${formId}`, {
    method: 'DELETE',
  });
}
