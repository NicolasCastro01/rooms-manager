import { defineConfig, devices } from '@playwright/test';

const DEFAULT_PORT = 3000;
const SERVER_START_TIMEOUT_MS = 180_000;
const port = Number(process.env.PORT ?? DEFAULT_PORT);
const baseURL = `http://localhost:${port}`;
const serverCommand = process.env.CI ? 'npm run build && npm run start' : 'npm run dev';

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './artifacts/test-results',
  globalSetup: './tests/e2e/global-setup.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { baseURL, trace: 'retain-on-failure', timezoneId: 'UTC' },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: {
    command: serverCommand,
    url: `${baseURL}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: SERVER_START_TIMEOUT_MS,
    env: { PORT: String(port) },
  },
});
