import { defineConfig } from '@playwright/test';
// Runs the visitor-facing suites against the real site. Usage: npx playwright test -c playwright.live.config.ts
export default defineConfig({
  testDir: './tests',
  testMatch: /(site|live-site|interactions)\.spec\.ts|audit\.spec\.ts/,
  timeout: 90_000,
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  use: { channel: 'chrome', baseURL: 'https://swypro.com' },
});
