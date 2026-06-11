import type { Page, Route } from '@playwright/test';

type MockResponse = {
  status?: number;
  body?: unknown;
  headers?: Record<string, string>;
};

async function fulfillJson(route: Route, response: MockResponse) {
  await route.fulfill({
    status: response.status ?? 200,
    headers: {
      'content-type': 'application/json',
      ...response.headers,
    },
    body: JSON.stringify(response.body ?? {}),
  });
}

export async function mockJson(page: Page, url: string | RegExp, response: MockResponse) {
  await page.route(url, async (route) => {
    await fulfillJson(route, response);
  });
}

export async function mockSessionSequence(page: Page, responses: MockResponse[]) {
  let index = 0;

  await page.route('**/bff/auth/session', async (route) => {
    const response = responses[Math.min(index, responses.length - 1)];
    index += 1;
    await fulfillJson(route, response);
  });
}
