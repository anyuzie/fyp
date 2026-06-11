import { http, HttpResponse } from 'msw';

export const handlers = [
  http.post('/bff/responses', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;

    return HttpResponse.json({
      response_id: 101,
      form_id: body.form_id,
      responses: body.responses ?? {},
      user_id: 1,
      created_at: '2026-04-05T00:00:00.000Z',
    });
  }),
];
