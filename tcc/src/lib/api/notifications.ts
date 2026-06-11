// src/lib/api/notifications.ts
import { apiFetch } from './client';

export type Notification = {
  notification_id: number;
  user_id: number;
  type: string;
  title: string;
  payload: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
  read_at: string | null;
};

export async function getNotifications(params?: { limit?: number; offset?: number }) {
  const query = new URLSearchParams();
  if (params?.limit !== undefined) query.set('limit', String(params.limit));
  if (params?.offset !== undefined) query.set('offset', String(params.offset));
  const qs = query.toString() ? `?${query.toString()}` : '';
  return apiFetch<Notification[]>(`/notifications${qs}`);
}

export async function getUnreadCount() {
  return apiFetch<{ count: number }>('/notifications/unread-count');
}

export async function markNotificationRead(id: number) {
  return apiFetch<Notification>(`/notifications/${id}/read`, { method: 'PATCH' });
}

export async function markAllNotificationsRead() {
  return apiFetch<{ updated: number }>('/notifications/mark-all-read', { method: 'PATCH' });
}
