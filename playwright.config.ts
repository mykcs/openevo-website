import { defineConfig, devices } from '@playwright/test';
import { primaryDeviceProfiles, primaryDeviceSpecs } from './tests/e2e/device-profiles';

const useFixedEvidence = process.env.PLAYWRIGHT_FIXED_EVIDENCE === '1';
const useSystemChrome = process.env.PLAYWRIGHT_USE_SYSTEM_CHROME === '1';
const reuseBuiltOutput = process.env.PLAYWRIGHT_REUSE_BUILD === '1';
const previewPort = process.env.PLAYWRIGHT_PORT ?? '4327';
const previewURL = `http://127.0.0.1:${previewPort}/`;

const requestedCiWorkers = process.env.PLAYWRIGHT_WORKERS;
let ciWorkers = 1;
if (requestedCiWorkers !== undefined) {
  const parsed = Number.parseInt(requestedCiWorkers, 10);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`PLAYWRIGHT_WORKERS must be a positive integer, got: ${requestedCiWorkers}`);
  }
  ciWorkers = parsed;
}

export default defineConfig({
  testDir: './tests/e2e',
  // The focused research-geometry cases intentionally walk every bilingual
  // explainer route and every step in sequence. Give the deterministic walk
  // enough execution time without changing any geometry/contrast/overflow
  // acceptance threshold.
  timeout: 90_000,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // Release acceptance is fail-closed: a flaky retry must not turn a failed
  // exact-head browser run into accepted evidence. Generic CI stays serial by
  // default; a known hosted runner can opt into bounded parallelism explicitly.
  retries: 0,
  workers: process.env.CI ? ciWorkers : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: previewURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...(useFixedEvidence ? devices['Desktop Chrome'] : primaryDeviceProfiles.chromium),
        ...(useSystemChrome ? { channel: 'chrome' } : {}),
      },
    },
    ...(['webkit-ipad', 'webkit-iphone'] as const).map(name => ({
      name,
      testMatch: primaryDeviceSpecs,
      use: primaryDeviceProfiles[name],
    })),
    // The sealed figure and regression populations use fixed viewport inputs.
    // Their optional desktop WebKit context is separate from ordinary device runs.
    ...(useFixedEvidence ? [{
      name: 'webkit',
      testIgnore: primaryDeviceSpecs,
      use: { ...devices['Desktop Safari'] },
    }] : []),
  ],
  webServer: {
    // Astro 7's preview command detaches into a background process, while
    // Playwright requires the configured server process to stay attached.
    // This server keeps that process attached and preserves static 404 status.
    command: reuseBuiltOutput
      ? `node scripts/playwright-static-server.mjs`
      : `npm run build && node scripts/playwright-static-server.mjs`,
    url: previewURL,
    // Never accept a server started from another worktree. A busy port now
    // fails fast, while PLAYWRIGHT_PORT lets parallel validation use isolation.
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
