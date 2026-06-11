// src/lib/api/templates.ts
import { apiFetch } from './client';
import { TemplateId, SurveyTemplate, CreateTemplatePayload } from './types';

// GET /templates
export async function getAllTemplates() {
  return apiFetch<SurveyTemplate[]>('/api/templates', {
    method: 'GET',
  });
}

// GET /templates/:id
export async function getTemplateById(id: TemplateId) {
  return apiFetch<SurveyTemplate>(`/api/templates/${id}`, {
    method: 'GET',
  });
}

// POST /templates
export async function createTemplate(payload: CreateTemplatePayload) {
  return apiFetch<{
    message: string;
    template: SurveyTemplate;
  }>('/api/templates', {
    method: 'POST',
    body: payload,
  });
}

// PUT /templates/:id
export async function updateTemplate(id: TemplateId, payload: Partial<CreateTemplatePayload>) {
  return apiFetch<{
    message: string;
    template: SurveyTemplate;
  }>(`/api/templates/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

// DELETE /templates/:id
export async function deleteTemplate(id: TemplateId) {
  return apiFetch<{ message: string }>(`/api/templates/${id}`, {
    method: 'DELETE',
  });
}
