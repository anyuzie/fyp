// src/lib/api/auth.ts

export type Role = 'admin' | 'parent';
export type Status = 'active' | 'deactivated';

export type AuthUser = {
  sub: string;
  email: string;
  firstname: string;
  lastname: string;
  role: Role;
  status: Status;
  school_id: number | null;
};

export type SessionResponse =
  | {
      authenticated: true;
      existingUser: false;
      onboardingRequired: true;
      role: Role;
      identity: {
        sub: string;
        email: string | null;
        firstName: string | null;
        lastName: string | null;
        fullName: string | null;
        phoneNumber: string | null; // ← add this
      };
    }
  | {
      authenticated: true;
      existingUser: true;
      onboardingRequired: boolean;
      user: {
        user_id: number;
        sub: string;
        email: string;
        first_name: string | null;
        last_name: string | null;
        full_name: string | null;
        role: Role;
        status: Status;
        user_flags: { onboarding_completed: boolean; [key: string]: boolean };
        school_id: number | null;
        phone_number: string | null;
        number_child: number | null;
        child_details: Array<{
          id?: string;
          school?: number | string;
          year?: string | number;
        }> | null;
      };
    };

type AuthErr = { code?: string; message?: string; error?: string };

const AUTH_API_BASE = '/api/auth';
const AUTH_BFF_BASE = '/bff/auth';

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export async function login(email: string, password: string): Promise<void> {
  const res = await fetch(`${AUTH_API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  });

  const data = await parseJson<AuthErr>(res);
  if (!res.ok) throw new Error(data.message || data.error || 'Login failed');
}

export async function logout(): Promise<void> {
  await fetch(`${AUTH_API_BASE}/logout`, {
    method: 'POST',
    credentials: 'include',
  });
}

export async function getSession(): Promise<SessionResponse> {
  const res = await fetch(`${AUTH_BFF_BASE}/session`, {
    method: 'GET',
    credentials: 'include',
  });

  const data = await parseJson<SessionResponse | AuthErr>(res);
  if (!res.ok) throw new Error((data as AuthErr).message || 'Failed to fetch session');

  return data as SessionResponse;
}

export async function me(): Promise<AuthUser> {
  const res = await fetch(`${AUTH_BFF_BASE}/me`, {
    method: 'GET',
    credentials: 'include',
  });

  const data = await parseJson<{ user: AuthUser } | AuthErr>(res);
  if (!res.ok) throw new Error((data as AuthErr).message || 'Failed to fetch user profile fkjash');

  return (data as { user: AuthUser }).user;
}

// ─── Signup ──────────────────────────────────────────────────────────────────

export type SignUpValues = {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
};

export async function signUp(values: SignUpValues): Promise<void> {
  const res = await fetch(`${AUTH_API_BASE}/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(values),
  });

  const data = await parseJson<AuthErr>(res);
  if (!res.ok) throw new Error(data.message || data.error || 'Sign up failed');
}

export async function confirmSignUp(email: string, code: string): Promise<void> {
  const res = await fetch(`${AUTH_API_BASE}/confirm-signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, code }),
  });

  const data = await parseJson<AuthErr>(res);
  if (!res.ok) throw new Error(data.message || data.error || 'Confirmation failed');
}
