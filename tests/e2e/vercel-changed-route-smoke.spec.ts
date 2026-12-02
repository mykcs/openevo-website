import { expect } from '@playwright/test';
import { primaryDeviceTest as test, recordPrimaryDevice } from './device-profiles';

type Theme = 'light' | 'dark';

const routes = [...new Set(
  (process.env.VERCEL_CHANGED_ROUTES ?? '')
    .split(',')
    .map((route) => route.trim())
    .filter(Boolean),
)];

const diagnosticViewports = process.env.PLAYWRIGHT_CHROMIUM_ROUTE_DIAGNOSTIC === '1'
  ? [{ width: 1440, height: 1000 }, { width: 440, height: 956 }]
  : [undefined];

if (routes.length === 0) {
  test('requires at least one exact changed route', () => {
    expect(routes, 'VERCEL_CHANGED_ROUTES must be provided by scripts/vercel-ui-gate.mjs').not.toEqual([]);
  });
} else {
  for (const route of routes) {
    for (const theme of ['light', 'dark'] as const) {
      for (const diagnosticViewport of diagnosticViewports) {
        const profile = diagnosticViewport ? `Chromium diagnostic ${diagnosticViewport.width}px ` : '';
        test(`${profile}${theme} keeps changed route ${route} deployable and contained`, async ({ page }, testInfo) => {
          if (diagnosticViewport) {
            expect(testInfo.project.name).toBe('chromium');
            await page.setViewportSize(diagnosticViewport);
          }
          await page.addInitScript((theme: Theme) => localStorage.setItem('atlas-theme', theme), theme);

          const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
          expect(response, `${route} should return an HTTP response`).not.toBeNull();
          expect(response!.ok(), `${route} should return a successful HTTP status`).toBe(true);

          await page.evaluate(async () => {
            if ('fonts' in document) await document.fonts.ready;
          });

          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          if (!diagnosticViewport) await recordPrimaryDevice(page, testInfo);
          const main = page.locator('#main-content');
          await expect(main).toBeVisible();
          await expect(main.locator('h1').first()).toBeVisible();

          const description = await page.locator('meta[name="description"]').getAttribute('content');
          expect(description?.trim().length ?? 0, `${route} should keep a non-empty description`).toBeGreaterThan(0);

          const geometry = await page.evaluate(() => ({
            viewport: document.documentElement.clientWidth,
            document: document.documentElement.scrollWidth,
            body: document.body.scrollWidth,
          }));
          expect(
            geometry.document,
            `${testInfo.project.name} ${theme} ${route} document width ${geometry.document}px should fit ${geometry.viewport}px viewport`,
          ).toBeLessThanOrEqual(geometry.viewport + 2);
          expect(
            geometry.body,
            `${testInfo.project.name} ${theme} ${route} body width ${geometry.body}px should fit ${geometry.viewport}px viewport`,
          ).toBeLessThanOrEqual(geometry.viewport + 2);
        });
      }
    }
  }
}
