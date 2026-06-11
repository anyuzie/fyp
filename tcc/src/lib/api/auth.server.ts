import { cookies } from 'next/headers';

export type Role = 'admin' | 'parent';
export type Status = 'active' | 'deactivated';

export type AuthUser = {
  sub: string;
  email: string;
  firstname: string;
  lastname: string;
  role: Role;
  status: Status;
  user_flags: { onboarding_completed: boolean; [key: string]: boolean };
};

type AuthErr = { code?: string; message?: string; error?: string };

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

function isAuthFailure(status: number, data: AuthErr): boolean {
  const authText = `${data.code || ''} ${data.message || ''} ${data.error || ''}`.toLowerCase();

  if (status === 401) return true;
  if (status === 403 && /(token|authoriz|auth|session|login|expire)/.test(authText)) return true;

  return /(token|authoriz|auth|session|login|expire)/.test(authText);
}

export async function meServer(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('idToken')?.value;

  if (!token) {
    return null;
  }

  const backendUrl =
    process.env.AWS_BACKEND_URL || process.env.BACKEND_URL || 'http://localhost:5001';

  const res = await fetch(`${backendUrl}/api/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  const data = await parseJson<{ user: AuthUser } | AuthErr>(res);

  if (!res.ok) {
    if (isAuthFailure(res.status, data as AuthErr)) {
      return null;
    }

    throw new Error((data as AuthErr).message || 'Failed to fetch user profile hehahehs');
  }

  return (data as { user: AuthUser }).user;
}
