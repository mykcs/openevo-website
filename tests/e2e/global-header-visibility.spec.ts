import { expect, type Page } from '@playwright/test';
import { primaryDeviceTest as test, recordPrimaryDevice } from './device-profiles';
import {
  bilingualStaticPaths,
  zhOnlyStaticPaths,
} from '../../src/lib/sitemapRoutes';
import { partitionRoundRobin } from '../../src/lib/ciRouteSharding';

type Theme = 'light' | 'dark';

type HeaderState = {
  name: string;
  theme: Theme;
  viewport: { width: number; height: number };
};

function headerStates(page: Page): HeaderState[] {
  const viewport = page.viewportSize();
  if (!viewport) throw new Error('The global header requires a fixed device viewport');
  return (['light', 'dark'] as const).map(theme => ({
    name: `${viewport.width}px ${theme}`, theme, viewport,
  }));
}

const staticPublicRoutes = [...new Set([
  ...bilingualStaticPaths,
  ...zhOnlyStaticPaths,
])];

// Model and paper detail pages are generated from one template per locale, so
// one real detail route per template class covers their page-owned CSS while
// the complete static route registry covers every standalone public page.
const dynamicTemplateRoutes = [
  '/models/qwen2-5-3b-instruct/',
  '/papers/seed/',
] as const;

const globalHeaderRoutePaths = [...new Set([
  ...staticPublicRoutes,
  ...dynamicTemplateRoutes,
])];

const fallbackRoute = '/__header-gate-404__/';

async function settleLayout(page: Page) {
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  }));
}

async function assertGlobalHeader(page: Page, path: string, state: HeaderState) {
  await page.evaluate((theme: Theme) => {
    document.documentElement.dataset.theme = theme;
  }, state.theme);
  await settleLayout(page);

  const context = `${path} / ${state.name}`;
  const snapshot = await page.evaluate(({ desktop }) => {
    const visible = (element: Element | null) => {
      if (!element) return false;
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none'
        && style.visibility !== 'hidden'
        && Number(style.opacity) > 0
        && rect.width > 0.5
        && rect.height > 0.5;
    };

    const headers = [...document.querySelectorAll('[data-site-header]')];
    const header = headers[0] ?? null;
    const main = document.querySelector('#main-content.site-main');
    const root = document.documentElement;
    const bodyStyle = getComputedStyle(document.body);
    const rootStyle = getComputedStyle(root);
    const mainRect = main?.getBoundingClientRect() ?? null;

    if (!header) {
      return {
        count: 0,
        headerVisible: false,
        display: 'missing',
        visibility: 'missing',
        opacity: 0,
        width: 0,
        height: 0,
        brandVisible: false,
        navigationVisible: false,
        rootScrollWidth: root.scrollWidth,
        rootClientWidth: root.clientWidth,
        bodyOverflowX: bodyStyle.overflowX,
        rootOverflowX: rootStyle.overflowX,
        mainVisible: visible(main),
        mainWidth: mainRect?.width ?? 0,
        mainLeft: mainRect?.left ?? 0,
        mainRight: mainRect?.right ?? 0,
      };
    }

    const style = getComputedStyle(header);
    const rect = header.getBoundingClientRect();
    return {
      count: headers.length,
      headerVisible: visible(header),
      display: style.display,
      visibility: style.visibility,
      opacity: Number(style.opacity),
      width: rect.width,
      height: rect.height,
      brandVisible: visible(header.querySelector('.brand')),
      navigationVisible: visible(header.querySelector(desktop ? '.desktop-nav' : '[data-menu-toggle]')),
      rootScrollWidth: root.scrollWidth,
      rootClientWidth: root.clientWidth,
      bodyOverflowX: bodyStyle.overflowX,
      rootOverflowX: rootStyle.overflowX,
      mainVisible: visible(main),
      mainWidth: mainRect?.width ?? 0,
      mainLeft: mainRect?.left ?? 0,
      mainRight: mainRect?.right ?? 0,
    };
  }, { desktop: state.viewport.width >= 1080 });

  expect(snapshot.count, `${context}: exactly one global site header must exist`).toBe(1);
  expect(snapshot.headerVisible, `${context}: global site header must be visible after computed CSS`).toBe(true);
  expect(snapshot.display, `${context}: header display`).not.toBe('none');
  expect(snapshot.visibility, `${context}: header visibility`).not.toBe('hidden');
  expect(snapshot.opacity, `${context}: header opacity`).toBeGreaterThan(0);
  expect(snapshot.height, `${context}: header must not collapse`).toBeGreaterThan(40);
  expect(snapshot.width, `${context}: header must span the usable viewport`).toBeGreaterThan(state.viewport.width * 0.9);
  expect(snapshot.brandVisible, `${context}: brand/home escape hatch must remain visible`).toBe(true);
  expect(
    snapshot.navigationVisible,
    state.viewport.width >= 1080
      ? `${context}: desktop navigation must be visible`
      : `${context}: responsive navigation control must be visible`,
  ).toBe(true);

  expect(snapshot.bodyOverflowX, `${context}: body overflow-x must not mask layout failures`).not.toBe('hidden');
  expect(snapshot.bodyOverflowX, `${context}: body overflow-x must not mask layout failures`).not.toBe('clip');
  expect(snapshot.rootOverflowX, `${context}: html overflow-x must not mask layout failures`).not.toBe('hidden');
  expect(snapshot.rootOverflowX, `${context}: html overflow-x must not mask layout failures`).not.toBe('clip');
  expect(
    snapshot.rootScrollWidth,
    `${context}: document horizontal overflow on public route (${snapshot.rootScrollWidth}px > ${snapshot.rootClientWidth}px)`,
  ).toBeLessThanOrEqual(snapshot.rootClientWidth + 2);

  expect(snapshot.mainVisible, `${context}: main content must remain visible`).toBe(true);
  expect(snapshot.mainWidth, `${context}: main content shell must not collapse`).toBeGreaterThan(state.viewport.width * 0.9);
  expect(snapshot.mainLeft, `${context}: main content must not escape left viewport edge`).toBeGreaterThanOrEqual(-2);
  expect(snapshot.mainRight, `${context}: main content must not escape right viewport edge`).toBeLessThanOrEqual(state.viewport.width + 2);
}

const globalHeaderRouteShardCount = 4;

for (let shardIndex = 0; shardIndex < globalHeaderRouteShardCount; shardIndex += 1) {
  test(`global shell and navigation survive computed CSS across every public route class [shard ${shardIndex + 1}/${globalHeaderRouteShardCount}]`, async ({ page }, testInfo) => {
    await page.addInitScript(() => localStorage.setItem('atlas-theme', 'light'));

    expect(staticPublicRoutes.length, 'public static route registry unexpectedly shrank').toBeGreaterThan(40);
    const routePaths = partitionRoundRobin(globalHeaderRoutePaths, globalHeaderRouteShardCount)[shardIndex]!;

    // Keep the existing per-route budget. Splitting changes scheduling granularity
    // only: every route and every geometry/theme assertion remains unchanged.
    const perRouteBudgetMs = 4_000;
    test.setTimeout(Math.max(120_000, routePaths.length * perRouteBudgetMs));
    expect(routePaths.length, `header route shard ${shardIndex + 1} unexpectedly empty`).toBeGreaterThan(0);

    for (const [index, path] of routePaths.entries()) {
      await test.step(path, async () => {
        const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
        expect(response?.status(), `${path}: public route must render successfully`).toBe(200);

        if (index === 0) await recordPrimaryDevice(page, testInfo);
        for (const state of headerStates(page)) {
          await assertGlobalHeader(page, path, state);
        }
      });
    }
  });
}

test('desktop navigation controls and skip link remain keyboard operable', async ({ page }, testInfo) => {
  await page.addInitScript(() => localStorage.setItem('atlas-theme', 'light'));
  const route = '/research/seed-openevo/study/results/';
  await page.goto(route, { waitUntil: 'domcontentloaded' });
  await recordPrimaryDevice(page, testInfo);
  const skip = page.locator('.skip-link');
  await skip.focus();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  const content = page.locator('#main-content');
  await expect(content).toBeFocused();
  await expect(content).toBeInViewport();
  await page.goto(route, { waitUntil: 'domcontentloaded' });
  const resourceMenu = page.locator('[data-resource-menu]');
  const resourceSummary = resourceMenu.locator('summary');
  await resourceSummary.click();
  await expect(resourceMenu).toHaveAttribute('open', '');
  await expect(resourceMenu.locator('.resource-menu__panel')).toBeVisible();
  const firstResourceLink = resourceMenu.locator('.resource-menu__links a').first();
  await firstResourceLink.focus();
  await expect(firstResourceLink).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(resourceMenu).not.toHaveAttribute('open', '');
  await expect(resourceSummary).toBeFocused();
});

test('shared navigation does not promote the model catalog as a direct destination', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const resourceMenu = page.locator('[data-resource-menu]');
  await resourceMenu.locator('summary').click();
  await expect(resourceMenu.locator('.resource-menu__links a[href="/models/"]')).toHaveCount(0);

  await page.goto('/research/seed-openevo/flow/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.research-navigation__links a[href="/models/qwen2-5-3b-instruct/#experiment-setup"]')).toHaveCount(0);
  await expect(page.locator('.research-navigation__links').getByRole('link', { name: '模型', exact: true })).toHaveCount(0);
});

test('404 fallback keeps a usable global navigation escape hatch', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('atlas-theme', 'light'));
  const response = await page.goto(fallbackRoute, { waitUntil: 'domcontentloaded' });
  expect(response?.status(), 'deliberate missing route should resolve through the 404 page').toBe(404);

  for (const state of headerStates(page)) {
    await assertGlobalHeader(page, fallbackRoute, state);
  }
});
