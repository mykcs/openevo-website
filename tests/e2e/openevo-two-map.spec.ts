import { desktopViewport, desktopDisplay } from './device-profiles';
import { expect, test, type Page } from '@playwright/test';
import { registerReaderJourneyTests } from './reader-journey.cases';
import { registerOpenEvoResearchDeepDiveTests } from './openevo-research-deep-dives.cases';

const root = '/research/seed-openevo/study/capability-exploration/';
const firstRun = `${root}first-run/`;
const successor = `${root}openevo-2-0/`;
const exploration = `${successor}exploration/`;
const report = `${successor}report/`;
const mechanism = `${root}mechanism-1-0/`;
const archive = `${root}archive/`;

async function assertNoPageOverflow(page: Page) {
  const geometry = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 2);
}

registerOpenEvoResearchDeepDiveTests();
registerReaderJourneyTests();

test('topic directory has four groups and one canonical location per research page', async ({ page }) => {
  const response = await page.goto(root, { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  await expect(page.locator('[data-topic-group]')).toHaveCount(4);
  const paths = await page.locator('[data-topic-route] a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths).toContain(mechanism);
  expect(paths).toContain(archive);
  expect(paths).toContain(report);
  await expect(page.locator('[data-topic-group="history"] a[href="'+archive+'"]')).toBeVisible();
  await expect(page.locator('[data-latest-evidence]')).toHaveCount(0);
  await assertNoPageOverflow(page);
});

test('Mechanism-1.0 exposes frozen passports, M1-D authorization without a start record, and explicit non-result boundaries', async ({ page }) => {
  const response = await page.goto(mechanism, { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  const map = page.getByTestId('openevo-mechanism-map');
  await expect(map.locator('[data-research-orientation] [data-orientation-field]')).toHaveCount(5);
  await expect(map.locator('[data-research-journey]')).toHaveCount(1);
  await expect(map.locator('[data-research-state-rail] [data-state-item]')).toHaveCount(4);
  await expect(map.getByRole('heading', { level: 1 })).toHaveText('AI 练习购物后，哪些变化真的有用？');
  await expect(map).not.toContainText('MECHANISM-1.0');
  for (const id of ['M1-A', 'M1-B', 'M1-C', 'M1-D']) await expect(map).toContainText(id);
  await expect(map.locator('[data-experiment="M1-D"]')).toContainText('1,440');
  await expect(map.locator('[data-experiment="M1-D"]')).toContainText('MiniMax');
  await expect(map).toContainText('SEED Stage2 = 0');
  await expect(map.locator('[data-experiment="M1-D"]')).toContainText('已授权，尚无开始记录');
  await expect(map).toContainText('结果未封存');
  await expect(map).toContainText('GPU0–3 SHARED RAY = AUTHORIZED');
  await expect(map).toContainText('M1-D STAGE1 = ACTIVATED');
  // Authority belongs to each experiment, not the whole program: the M1-A
  // successor remains locked even though M1-D Stage1 has an independent release.
  for (const id of ['M1-A', 'M1-B', 'M1-C']) await expect(map.locator(`[data-experiment="${id}"]`)).toHaveAttribute('data-execution', 'locked');
  await expect(map.locator('[data-experiment="M1-D"]')).toHaveAttribute('data-execution', 'authorized');
  await assertNoPageOverflow(page);
});

test('first-run gives the subject and result attention before optional orientation detail', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(firstRun, { waitUntil: 'domcontentloaded' });
  const orientation = page.locator('[data-research-orientation]');
  await expect(orientation).toHaveAttribute('data-layout', 'focus');
  await expect(orientation.getByRole('heading', { level: 1 })).toHaveText('3B 和 7B 的第一轮实验');
  await expect(orientation.locator('[data-reader-purpose]')).toContainText('7B 持续更新参数，并完成最终测试');
  await expect(orientation.locator('.research-orientation__action')).toContainText('看两种模型各自发生了什么');
  const optional = orientation.locator('.research-orientation__details');
  await expect(optional.locator('summary')).toHaveText('实验信息');
  await expect(orientation.locator('[data-orientation-field]')).toHaveCount(5);
  await expect(orientation.locator('[data-orientation-field]').first()).toBeHidden();
  const actionBottom = await orientation.locator('.research-orientation__action').evaluate((node) => node.getBoundingClientRect().bottom);
  expect(actionBottom).toBeLessThanOrEqual(desktopViewport.height);
  await optional.locator('summary').click();
  await expect(orientation.locator('[data-orientation-field]').first()).toBeVisible();
  await assertNoPageOverflow(page);
});

test('first-run defaults to 7B, switches to 3B, and restores focus after detail close', async ({ page }) => {
  await page.goto(firstRun, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-research-orientation] [data-orientation-field]')).toHaveCount(5);
  await expect(page.locator('[data-research-journey] [data-research-step]')).toHaveCount(3);
  const lineageDepth = page.locator('[data-research-depth="history"]');
  await lineageDepth.locator('summary').first().click();
  const arm7 = page.locator('[data-first-run-arm="7b"]');
  const arm3 = page.locator('[data-first-run-arm="3b"]');
  await expect(arm7).toHaveAttribute('aria-pressed', 'true');
  const opaqueHistoricalCopy = /clean exact success|invalid termination|action validity|premature-lineage|downstream state|fresh Stage 1 successor|学习链条已经点燃|参数几何已经封口/;
  await expect(page.locator('[data-first-run-panel="7b"]')).not.toContainText(opaqueHistoricalCopy);
  await expect(page.locator('[data-first-run-panel="7b"]')).toContainText('143 次参数更新');
  await arm3.click();
  await expect(arm3).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-first-run-panel="3b"]')).toBeVisible();
  await expect(page.locator('[data-first-run-panel="3b"]')).not.toContainText(opaqueHistoricalCopy);
  await expect(page.locator('[data-first-run-panel="3b"]')).toContainText('128 次尝试中，有 33 次因动作无效而结束');
  const detail = page.locator('[data-first-run-panel="3b"] [data-first-run-detail]').first();
  await detail.click();
  await expect(page.locator('[data-first-run-detail-layer]')).toBeVisible();
  await expect(page.locator('[data-first-run-detail-layer]')).not.toContainText(opaqueHistoricalCopy);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-first-run-detail-layer]')).toBeHidden();
  await expect(detail).toBeFocused();
  await assertNoPageOverflow(page);
});

test('successor gateway exposes exactly two reading modes and shared Stage1 facts', async ({ page }) => {
  await page.goto(successor, { waitUntil: 'domcontentloaded' });
  const gateway = page.getByTestId('openevo-successor-gateway');
  await expect(gateway.locator('[data-successor-mode]')).toHaveCount(2);
  await expect(gateway.locator('[data-successor-mode="exploration"]')).toHaveAttribute('href', exploration);
  await expect(gateway.locator('[data-successor-mode="report"]')).toHaveAttribute('href', report);
  await expect(gateway).toContainText('202609030400');
  await expect(gateway).toContainText('22 / 1440');
  await expect(gateway).toContainText('50 / 1440');
  await assertNoPageOverflow(page);
});

for (const path of [root, firstRun, successor, exploration, report, mechanism, archive, `${root}stage1-previous/`, `${root}stage2-256-window/`, `${root}stage2-ceiling/`, `${successor}harness-2-0/`, `${root}stage1-evolution/`]) {
  test(`desktop route ${path} is healthy`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('pageerror', (error) => errors.push(String(error)));
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await assertNoPageOverflow(page);
    expect(errors).toEqual([]);
  });
}

for (const theme of ['light', 'dark'] as const) {
  for (const path of [root, firstRun, successor, exploration, report, mechanism, archive]) {
    test(`${theme} theme keeps ${path} readable and overflow-safe`, async ({ page }) => {
      await page.addInitScript((nextTheme) => localStorage.setItem('atlas-theme', nextTheme), theme);
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await assertNoPageOverflow(page);
      await expect(page.locator('body')).toBeVisible();
      expect(await page.locator('h1').evaluate((el) => getComputedStyle(el).color)).not.toBe('rgba(0, 0, 0, 0)');
    });
  }
}

for (const path of [root]) {
  test(`alternate path keeps ${path} usable`, async ({ page }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await assertNoPageOverflow(page);
    await expect(page.locator('[data-topic-group]')).toHaveCount(4);
  });
}

for (const path of [root, firstRun, successor, exploration, report, mechanism, archive]) {
  test(`desktop layout keeps ${path} usable`, async ({ page }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await assertNoPageOverflow(page);
  });
}

test('report evidence details are keyboard-operable and preserve visible claim boundaries', async ({ page }) => {
  await page.goto(report, { waitUntil: 'domcontentloaded' });
  const details = page.locator('[data-paper-step="carriers"] details').filter({ has: page.getByText('展开 4096 → 10+10 的证据链', { exact: true }) });
  await details.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(details).toHaveAttribute('open', '');
  await expect(page.getByText('解释边界：')).toBeVisible();
});

test('reduced motion preserves static map semantics', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(firstRun, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-research-journey]')).toBeVisible();
  const firstRunDepth = page.locator('[data-research-depth="history"]');
  await firstRunDepth.locator('summary').first().click();
  await expect(page.locator('[data-first-run-arm="7b"]')).toBeVisible();
  await expect(page.locator('[data-node-kind="scientific-amendment"]').first()).toBeVisible();
  await page.goto(exploration, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-research-journey]')).toBeVisible();
  const explorationDepth = page.locator('[data-research-depth="history"]');
  await explorationDepth.locator('summary').first().click();
  await expect(page.locator('[data-exploration-detour="horizon"]')).toBeVisible();
  await expect(page.locator('[data-quest="freeze"]')).toBeVisible();
  await page.goto(report, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-paper-step="boundary"]')).toBeVisible();
});

test('successor gateway retains the seven experiment design families with pinned technical evidence', async ({ page }) => {
  await page.goto(successor, { waitUntil: 'domcontentloaded' });
  const catalog = page.getByTestId('openevo-experiment-design-catalog');
  const catalogDepth = page.locator('[data-research-depth="history"]');
  await catalogDepth.locator('summary').first().click();
  await expect(catalog).toBeVisible();
  await expect(catalog.locator('[data-design-family]')).toHaveCount(7);
  const firstDetails = catalog.locator('details').first();
  await firstDetails.locator('summary').click();
  await expect(firstDetails.locator('a').first()).toBeVisible();
  await assertNoPageOverflow(page);
});

for (const width of [desktopViewport.width]) {
  for (const theme of ['light', 'dark']) {
    test(`organized content remains navigable without JavaScript ${width}/${theme}`, async ({ browser }, info) => {
      const context = await browser.newContext({ javaScriptEnabled: false, ...desktopDisplay });
      const page = await context.newPage();
      try {
        await page.goto('/research/seed-openevo/study/', { waitUntil: 'domcontentloaded' });
        await page.locator('html').evaluate((el, mode) => el.setAttribute('data-theme', mode), theme);
        const detail = page.locator('[data-experiment-details="directapply-1p7b"]');
        await detail.locator('summary').click();
        await expect(detail.locator('a[href$="/sd-lora-equivalence/"]')).toBeVisible();
        await expect(detail.locator('a[href$="/sd-lora-bounded-state/"]')).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
        await page.screenshot({ path: info.outputPath(`study-${width}-${theme}.png`), fullPage: true });
        await page.goto('/research/seed-openevo/study/capability-exploration/', { waitUntil: 'domcontentloaded' });
        await page.locator('html').evaluate((el, mode) => el.setAttribute('data-theme', mode), theme);
        await expect(page.locator('[data-topic-group]')).toHaveCount(4);
        await expect(page.locator('[data-topic-group="history"] a[href$="/archive/"]')).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
        await page.screenshot({ path: info.outputPath(`topics-${width}-${theme}.png`), fullPage: true });
      } finally { await context.close(); }
    });
  }
}
