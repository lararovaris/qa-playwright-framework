import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT ?? 3000);
const BASE_URL = process.env.BASE_URL ?? `http://localhost:${PORT}`;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI, // a stray test.only must never pass CI
  retries: isCI ? 2 : 0, // retries are reported as "flaky", never hidden
  workers: isCI ? 2 : undefined,
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'api', testDir: './tests/api' },
    { name: 'e2e-chromium', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'] } },
    { name: 'e2e-firefox', testDir: './tests/e2e', use: { ...devices['Desktop Firefox'] } },
    { name: 'e2e-mobile', testDir: './tests/e2e', grep: /@smoke/, use: { ...devices['Pixel 7'] } },
    { name: 'a11y', testDir: './tests/a11y', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined // testing a deployed environment: don't start the local app
    : {
        command: 'node demo-app/server.mjs',
        url: `${BASE_URL}/api/health`,
        reuseExistingServer: !isCI,
        env: { PORT: String(PORT) },
      },
});