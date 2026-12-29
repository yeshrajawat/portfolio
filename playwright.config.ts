import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 3,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4329',
    // Uses the installed Chrome locally. CI downloads Chromium.
    channel: process.env.CI ? undefined : 'chrome',
  },
  webServer: {
    command: 'npm run preview -- --port 4329 --ignore-lock',
    url: 'http://localhost:4329/',
    reuseExistingServer: false,
  },
});
