import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.PORT ?? 3100);
const backendPort = process.env.PLAYWRIGHT_BACKEND_PORT ?? '4010';

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${port}`;

const backendBaseURL = process.env.PLAYWRIGHT_API_BASE_URL ?? `http://127.0.0.1:${backendPort}`;

const backendHealthURL = process.env.PLAYWRIGHT_BACKEND_HEALTH_URL ?? `${backendBaseURL}/health`;

export default defineConfig({
  testDir: './src/test/e2e',

  // Safer for stateful E2E flows
  fullyParallel: false,

  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,

  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }], ['list']] : 'list',

  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: [
    {
      command: 'node ./src/test/e2e/support/mock-backend.cjs',
      url: backendHealthURL,
      reuseExistingServer: !process.env.CI,
      stdout: 'pipe',
      stderr: 'pipe',
      timeout: 30_000,
      env: {
        PLAYWRIGHT_BACKEND_PORT: backendPort,
      },
    },
    {
      command: `npm run build && npm run start -- --hostname 127.0.0.1 --port ${port}`,
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      stdout: 'pipe',
      stderr: 'pipe',
      timeout: 180_000,
      env: {
        ASSET_URL: process.env.ASSET_URL ?? 'https://example.com',
        BACKEND_URL: backendBaseURL,
        AWS_BACKEND_URL: backendBaseURL,
      },
    },
  ],
});
