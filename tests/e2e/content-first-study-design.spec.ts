import { desktopViewport } from './device-profiles';
import { expect, test } from '@playwright/test';

const study = '/research/seed-openevo/study/';
const design = '/research/seed-openevo/study/capability-exploration/openevo-2-0/';

test('Study keeps the seven real experiments as the primary directory', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(study, { waitUntil: 'domcontentloaded' });

  await expect(page.locator('h1')).toContainText('实验目录');
  await expect(page.locator('[data-experiment-primary]')).toHaveCount(7);
  await expect(page.locator('[data-research-progression]')).toHaveCount(7);
  await page.locator('[data-experiment-details] > summary').first().click();
  const firstProgression = page.locator('[data-research-progression]').first();
  await expect(firstProgression).toContainText('当时的问题');
  await expect(firstProgression).toContainText('结果边界');
  await expect(firstProgression).toContainText('留下的下一问');
  await expect(page.locator('.experiment-node')).toHaveCount(8);
  await expect(page.locator('.experiment-node').first()).toHaveCSS('border-radius', '0px');
  await expect(page.locator('.secondary-routes')).toContainText('跨实验入口');
});

test('Successor design page uses editorial choices and one shared comparison axis', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(design, { waitUntil: 'domcontentloaded' });

  const choices = page.locator('[data-reading-choice] > a');
  await expect(choices).toHaveCount(2);
  await expect(choices.nth(0)).toContainText('实验报告');
  await expect(choices.nth(1)).toContainText('设计与排查过程');
  await expect(choices.nth(0)).toHaveCSS('border-radius', '0px');

  const comparison = page.locator('.successor-gateway__comparison');
  await expect(comparison).toBeVisible();
  await expect(comparison.locator('[data-arm]')).toHaveCount(2);
  await expect(comparison).toContainText('Qwen2.5-3B');
  await expect(comparison).toContainText('Qwen3-1.7B');

  const frozenIdentity = page.locator('.successor-gateway__snapshot-source');
  await expect(frozenIdentity).not.toHaveAttribute('open', '');
  await expect(frozenIdentity.locator('summary')).toContainText('冻结身份');
});

test('Design catalog keeps claim boundaries visible and raw source links secondary', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(design, { waitUntil: 'domcontentloaded' });

  const depth = page.locator('[data-research-depth="history"]');
  await depth.locator(':scope > summary').click();

  const catalog = page.locator('[data-testid="openevo-experiment-design-catalog"]');
  await expect(catalog).toBeVisible();
  await expect(catalog.locator('h2')).toContainText('六个科学设计');
  await expect(catalog.locator('[data-design-family]')).toHaveCount(7);
  await expect(catalog).toContainText('冻结或预注册都不等于运行完成');
  await expect(catalog.locator('.design-catalog__boundary')).toContainText('设计目录不是实验结果');

  const evidence = catalog.locator('.design-catalog__evidence');
  await expect(evidence).not.toHaveAttribute('open', '');
  await expect(evidence.locator('summary')).toContainText('原始证据');
});

for (const width of [desktopViewport.width]) {
  test(`Study and successor design stay contained at ${width}px`, async ({ page }) => {
    await page.setViewportSize(desktopViewport);
    for (const route of [study, design]) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
      expect(overflow, `${route} overflows at ${width}px`).toBe(false);
    }
  });
}

for (const width of [desktopViewport.width]) {
  for (const theme of ['light', 'dark']) {
    test(`Study meeting links historical questions to Stage1 at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize(desktopViewport);
      await page.addInitScript((value) => localStorage.setItem('atlas-theme', value), theme);
      await page.goto(study, { waitUntil: 'domcontentloaded' });
      const meeting = page.locator('[data-advisor-meeting]');
      const stage1 = page.locator('[data-experiment-primary="stage1-learning-objectives"]');
      await expect(meeting.locator('h2')).toHaveText('和L 学长开会');
      await expect(meeting.locator('time')).toHaveAttribute('datetime', '2026-09-22');
      await expect(meeting).toContainText('哪一种更适合训练 Stage2 的起始参数');
      await meeting.locator('summary').click();
      await expect(meeting.locator('details > ul > li')).toHaveCount(6);
      await expect(meeting).toContainText('检查 120 轮附近是否已经达到平台');
      await expect(meeting).toContainText('不能直接说明 rank8 就足够保留能力');
      await expect(meeting.locator('.meeting-source a').last()).toHaveAttribute('href', /ADVISOR_RESEARCH_RECONCILIATION_2026-09-28/);
      const meetingBox = await meeting.boundingBox();
      const stage1Box = await stage1.boundingBox();
      expect(meetingBox).not.toBeNull();
      expect(stage1Box).not.toBeNull();
      expect(meetingBox!.y + meetingBox!.height).toBeLessThanOrEqual(stage1Box!.y);
      await expect(stage1.locator('..').locator('..').locator('.experiment-node__rail')).toHaveText('08');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await meeting.locator('summary').click();
      await expect(meeting.locator('details')).not.toHaveAttribute('open', '');
    });
  }
}
