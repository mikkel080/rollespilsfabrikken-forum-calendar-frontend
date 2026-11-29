import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: /.*\.spec\.mjs/,
  // Baseline images live next to the suite, one folder per viewport. SNAPSHOT_DIR selects another set
  // (e.g. a baseline recorded on modified data to verify a page whose approved change shifts the layout).
  snapshotPathTemplate: `{testDir}/${process.env.SNAPSHOT_DIR ?? 'screenshots'}/{projectName}/{arg}{ext}`,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.APP_URL ?? 'http://localhost:8080',
    locale: 'da-DK',
    timezoneId: 'Europe/Copenhagen',
    trace: 'retain-on-failure',
  },
  expect: {
    // Parity means pixel-identical. Loosen per test only with a recorded reason.
    toHaveScreenshot: { maxDiffPixels: 0, animations: 'disabled', caret: 'hide', scale: 'css' },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
