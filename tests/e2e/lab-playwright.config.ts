import { defineConfig } from '@playwright/test';
import { primaryDeviceProfiles } from './device-profiles';

const port = Number(process.env.PLAYWRIGHT_PORT ?? 4327);
const baseURL = `http://127.0.0.1:${port}/`;

export default defineConfig({
  testDir: '.',
  // The canonical Chromium shard saves screenshots under root test-results/.
  // Lab runs second in the same job. Give Lab its own nested output directory
  // so Playwright cannot erase the shard's visual proof during cleanup.
  // Playwright resolves this path relative to this config (tests/e2e/).
  outputDir: '../../test-results/lab-gate',
  testMatch: 'lab-server-visual-qa.spec.ts',
  fullyParallel: false,
  forbidOnly: true,
  // The Lab gate must prove a clean first attempt. Its former retry masked a
  // hydration/connector scheduling race instead of fixing the synchronization
  // boundary, so keep retries disabled now that the test waits for readiness.
  retries: 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: primaryDeviceProfiles.chromium,
    },
  ],
  webServer: {
    cwd: process.cwd(),
    command: 'node scripts/playwright-static-server.mjs',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
