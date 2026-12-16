import { defineConfig, devices } from '@playwright/test';

// Two builds are tested (npm run build:test makes both):
//  - dist/       what visitors get: contact details instead of a form while forms are off
//  - dist-test/  the same site with the enquiry forms switched on but sending nothing
const server = (dir: string, port: number) => ({
  command: `node scripts/serve.mjs ${dir} ${port}`,
  url: `http://127.0.0.1:${port}`,
  reuseExistingServer: true,
  timeout: 60_000,
});
const formSpecs = /(forms|assistant)\.spec\.ts/;

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  projects: [
    { name: 'site', testIgnore: formSpecs, use: { channel: 'chrome', baseURL: 'http://127.0.0.1:4322' } },
    { name: 'forms', testMatch: formSpecs, use: { channel: 'chrome', baseURL: 'http://127.0.0.1:4323' } },
    // iPhone / Safari engine. Bugs like the zero-height mobile menu only show up here.
    { name: 'iphone', testMatch: /(site|live-site|interactions)\.spec\.ts/, use: { ...devices['iPhone 14'], baseURL: 'http://127.0.0.1:4322' } },
  ],
  webServer: [server('dist', 4322), server('dist-test', 4323)],
});
