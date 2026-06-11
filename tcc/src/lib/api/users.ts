import { apiFetch } from './client';

export type DbUser = {
  user_id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string | null;
  role: 'admin' | 'parent';
  is_active: boolean;
  number_child: number | null;
  child_details: Array<{ name?: string; school?: number | string }> | null;
  school_id: number | null;
};

export type UpdateUserPayload = Partial<{
  first_name: string;
  last_name: string;
  full_name: string;
  organisation: string;
  phone_number: string;
  number_child: number;
  child_details: Array<{ name?: string; school?: number | string }>;
}>;

// Get all users — backend returns DbUser[] directly (no wrapper object)
export async function getAllUsers(): Promise<DbUser[]> {
  return apiFetch<DbUser[]>('/api/users', {
    method: 'GET',
  });
}

export async function getUserByEmail(email: string): Promise<DbUser> {
  return apiFetch<DbUser>(`/api/users/by-email?email=${encodeURIComponent(email)}`, {
    method: 'GET',
  });
}

export async function updateUser(userId: number, patch: UpdateUserPayload): Promise<DbUser> {
  return apiFetch<DbUser>(`/api/users/${userId}`, {
    method: 'PUT',
    body: patch,
  });
}
