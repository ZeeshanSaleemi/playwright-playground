import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
  ['html', { open: 'never' }],
  ['allure-playwright'],
  ],
  timeout: 60000,

  webServer: {
    command: 'node serve.js',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },

  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    navigationTimeout: 60000,
    headless: process.env.CI ? true : false,
  },

  projects: [
    {
      name: 'chromium',
      testIgnore: /api[\w-]*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'api',
      testMatch: /api[\w-]*\.spec\.ts/,
      use: { baseURL: 'https://jsonplaceholder.typicode.com' },
    },
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
});