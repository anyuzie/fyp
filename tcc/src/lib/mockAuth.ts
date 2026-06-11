// src/lib/mockAuth.ts
export type Role = 'admin' | 'parent';
export type UserStatus = 'active' | 'deactivated';

export type SessionPayload = {
  sub: string;
  email: string;
  firstname: string;
  lastname: string;
  role: Role;
  status: UserStatus;
  iat: number;
  exp: number;
};

const SESSION_TTL_SECONDS = 60 * 60; // 1 hour

export function makeSession(user: {
  sub: string;
  email: string;
  firstname: string;
  lastname: string;
  role: Role;
  status: UserStatus;
}): SessionPayload {
  const now = Math.floor(Date.now() / 1000);
  return {
    sub: user.sub,
    email: user.email,
    firstname: user.firstname,
    lastname: user.lastname,
    role: user.role,
    status: user.status,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
}

export function encodeSession(payload: SessionPayload): string {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

export function decodeSession(value: string): SessionPayload | null {
  try {
    const json = Buffer.from(value, 'base64url').toString('utf8');
    const parsed = JSON.parse(json) as SessionPayload;

    const now = Math.floor(Date.now() / 1000);
    if (!parsed?.exp || parsed.exp < now) return null;

    return parsed;
  } catch {
    return null;
  }
}

export function makeMockTokens(payload: SessionPayload) {
  const tokenLike = (kind: 'access' | 'id' | 'refresh') =>
    Buffer.from(
      JSON.stringify({ kind, ...payload, iss: 'mock-cognito', aud: 'mock-client' }),
      'utf8',
    ).toString('base64url');

  return {
    accessToken: tokenLike('access'),
    idToken: tokenLike('id'),
    refreshToken: tokenLike('refresh'),
    tokenType: 'Bearer',
    expiresIn: payload.exp - payload.iat,
  };
}

export const SESSION_COOKIE_NAME = 'cc_session';
