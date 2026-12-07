import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30000,
  use: {
    baseURL: 'http://localhost:4321',
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1280, height: 800 },
  },
  webServer: [
    {
      command: 'npm run dev:backend',
      url: 'http://localhost:3000/api/booking/slots',
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: 'npm run dev:astro',
      url: 'http://localhost:4321/ru/',
      reuseExistingServer: !process.env.CI,
      timeout: 60000,
    },
  ],
});
