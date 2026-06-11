// src/lib/api/client.ts
export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

type ApiFetchOptions = Omit<RequestInit, 'body'> & {
  body?: unknown; // we'll JSON.stringify automatically
};

const API_BASE_URL = '/bff';

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function getErrorMessageFromData(data: unknown): string | null {
  if (!isRecord(data)) return null;

  const err = data['error'];
  if (typeof err === 'string') return err;

  // (optional) sometimes APIs return { message: "..." }
  const msg = data['message'];
  if (typeof msg === 'string') return msg;

  return null;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { headers, body, ...rest } = options;
  // console.log('wassup homie!');

  let cleanPath = path.replace(/^\/api/, '');
  if (!cleanPath.startsWith('/')) {
    cleanPath = '/' + cleanPath;
  }

  const res = await fetch(`${API_BASE_URL}${cleanPath}`, {
    ...rest,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(headers ?? {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const contentType = res.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const data: unknown = isJson
    ? await res.json().catch(() => null)
    : await res.text().catch(() => null);

  if (!res.ok) {
    const msg = getErrorMessageFromData(data) ?? `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, data);
  }

  return data as T;
}
