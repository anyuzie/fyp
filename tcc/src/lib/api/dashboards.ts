// src/lib/api/dashboards.ts
import { apiFetch } from './client';
import type { Dashboard, DashboardLayoutType, WidgetConfig } from '../../types/dashboard';

export type DashboardApiRow = {
  dashboard_id: number;
  name: string;
  config: {
    layoutType: DashboardLayoutType;
    widgets: WidgetConfig[];
    description?: string;
    surveyIds?: string[];
    questionIds?: string[];
  };
};

export type SaveDashboardPayload = {
  dashboard_id?: number;
  email: string;
  name: string;
  description?: string;
  layoutType: DashboardLayoutType;
  widgets: WidgetConfig[];
  surveyIds: string[];
  questionIds: string[];
};

export async function listDashboards(email: string): Promise<DashboardApiRow[]> {
  return apiFetch<DashboardApiRow[]>(`/api/dashboards?email=${encodeURIComponent(email)}`, {
    method: 'GET',
    // credentials: 'include', // keep if your BE uses cookies/session
  });
}

export async function saveDashboard(payload: SaveDashboardPayload): Promise<DashboardApiRow> {
  return apiFetch<DashboardApiRow>('/api/dashboards', {
    method: 'POST',
    // credentials: 'include',
    body: payload,
  });
}

export async function deleteDashboard(dashboardId: number): Promise<void> {
  return apiFetch<void>(`/api/dashboards/${dashboardId}`, {
    method: 'DELETE',
  });
}

// Optional: map BE → FE shape in one place
export function mapDashboards(rows: DashboardApiRow[]): Dashboard[] {
  return rows.map((d) => ({
    id: d.dashboard_id.toString(),
    name: d.name,
    description: d.config?.description || '',
    layoutType: d.config.layoutType,
    widgets: d.config.widgets ?? [],
    surveyIds: d.config.surveyIds ?? [],
    questionIds: d.config.questionIds ?? [],
  }));
}
