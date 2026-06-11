import { apiFetch } from '@/src/lib/api/client';
import { createPublicSurveyResponse, createSurveyResponse } from '@/src/lib/api/responses';

jest.mock('@/src/lib/api/client', () => ({
  apiFetch: jest.fn(),
}));

describe('responses api', () => {
  const mockApiFetch = apiFetch as jest.MockedFunction<typeof apiFetch>;

  beforeEach(() => {
    mockApiFetch.mockReset();
  });

  it('posts form_id and responses to the authenticated responses endpoint', async () => {
    mockApiFetch.mockResolvedValue({
      response_id: 101,
      form_id: 7,
      responses: { question_1: 'yes' },
      user_id: '1',
      created_at: '2026-04-05T00:00:00.000Z',
    });

    const payload = {
      form_id: 7,
      responses: {
        question_1: 'yes',
      },
    };

    const result = await createSurveyResponse(payload);

    expect(result).toMatchObject({
      response_id: 101,
      form_id: 7,
      responses: {
        question_1: 'yes',
      },
    });
    expect(mockApiFetch).toHaveBeenCalledWith('/responses', {
      method: 'POST',
      body: payload,
    });
  });

  it('posts public survey responses to the public endpoint', async () => {
    mockApiFetch.mockResolvedValue({
      response_id: 202,
      form_id: 9,
      responses: { question_1: 'green' },
      user_id: null,
      created_at: '2026-04-05T00:00:00.000Z',
    });

    const payload = {
      form_id: 9,
      responses: {
        question_1: 'green',
      },
    };

    await createPublicSurveyResponse(payload);

    expect(mockApiFetch).toHaveBeenCalledWith('/responses/public', {
      method: 'POST',
      body: payload,
    });
  });
});
