import { ApiError, apiFetch } from '@/src/lib/api/client';

describe('apiFetch', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('normalizes /api paths and sends JSON with credentials', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({ ok: true }),
      text: async () => '',
    });

    const result = await apiFetch<{ ok: boolean }>('/api/responses', {
      method: 'POST',
      body: { form_id: 7 },
    });

    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith('/bff/responses', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ form_id: 7 }),
    });
  });

  it('throws ApiError with the backend error message', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      headers: { get: () => 'application/json' },
      json: async () => ({ error: 'form_id and responses are required' }),
      text: async () => '',
    });

    await expect(apiFetch('/responses', { method: 'POST' })).rejects.toEqual(
      expect.objectContaining<ApiError>({
        name: 'ApiError',
        message: 'form_id and responses are required',
        status: 400,
      }),
    );
  });
});
