import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;
const BUILD_TIMEOUT_MS = 180_000;
const CI_RETRIES = 2;
const ci = Boolean(process.env.CI);
const START_COMMAND = `npm run start -- --port ${PORT}`;
const BUILD_AND_START_COMMAND = `npm run build && ${START_COMMAND}`;

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: ci,
  retries: ci ? CI_RETRIES : 0,
  reporter: ci ? 'github' : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: ci ? START_COMMAND : BUILD_AND_START_COMMAND,
    url: BASE_URL,
    reuseExistingServer: !ci,
    timeout: BUILD_TIMEOUT_MS,
  },
});
