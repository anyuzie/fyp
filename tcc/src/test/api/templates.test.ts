import { apiFetch } from '@/src/lib/api/client';
import { createTemplate } from '@/src/lib/api/templates';

jest.mock('@/src/lib/api/client', () => ({
  apiFetch: jest.fn(),
}));

describe('templates api', () => {
  const mockApiFetch = apiFetch as jest.MockedFunction<typeof apiFetch>;

  beforeEach(() => {
    mockApiFetch.mockReset();
  });

  it('posts template payloads to the templates endpoint', async () => {
    const payload = {
      title: 'Green Schools Template',
      description: 'Reusable sustainability survey',
      schema_json: {
        pages: [
          {
            name: 'page-1',
            title: 'Section 1',
            elements: [],
          },
        ],
      },
      metadata: {
        isDirected: false,
      },
    };

    mockApiFetch.mockResolvedValue({
      message: 'Template created',
      template: {
        template_id: 1,
        ...payload,
        owner_id: 42,
        created_at: '2026-04-05T00:00:00.000Z',
      },
    });

    const result = await createTemplate(payload);

    expect(result.message).toBe('Template created');
    expect(mockApiFetch).toHaveBeenCalledWith('/api/templates', {
      method: 'POST',
      body: payload,
    });
  });
});
