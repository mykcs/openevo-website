import { desktopViewport } from './device-profiles';
import { expect, test, type Page } from '@playwright/test';

async function settle(page: Page) {
  await page.evaluate(async () => {
    if ('fonts' in document) await document.fonts.ready;
  });
  await page.waitForTimeout(50);
}

test('home navigation returns focus on Escape and leaves the page scrollable', async ({ page }) => {
  await page.goto('/');
  await settle(page);
  const trigger = page.locator('[data-resource-menu] summary');
  await trigger.press('Enter');
  const panel = page.locator('.resource-menu__panel');
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('link').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(panel).toBeHidden();
  await expect(page.locator('html')).not.toHaveClass(/mobile-nav-open/);
});

for (const { width } of [desktopViewport] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`Home leads from evidence to research next steps at ${width}px in ${theme} theme`, async ({ page }) => {
      await page.setViewportSize(desktopViewport);
      await page.addInitScript((value: string) => localStorage.setItem('atlas-theme', value), theme);
      for (const route of ['/', '/en/']) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const answer = page.locator('.home-answer');
        const next = page.locator('.home-next');
        const reflection = page.locator('.home-challenges');
        await expect(answer).toBeVisible();
        await expect(next).toBeVisible();
        await expect(reflection).toBeVisible();
        await expect(next.getByRole('link')).toHaveCount(4);

        const geometry = await page.evaluate(() => {
          const rect = (selector: string) =>
            document.querySelector<HTMLElement>(selector)!.getBoundingClientRect();
          const answerBox = rect('.home-answer');
          const nextBox = rect('.home-next');
          const reflectionBox = rect('.home-challenges');
          return {
            nextAfterAnswer: nextBox.top >= answerBox.bottom - 2,
            reflectionAfterNext: reflectionBox.top >= nextBox.bottom - 2,
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          };
        });
        expect(geometry.nextAfterAnswer, `${route} ${width} ${theme}: next step follows answers`).toBe(true);
        expect(geometry.reflectionAfterNext, `${route} ${width} ${theme}: reflection is supporting material`).toBe(true);
        expect(geometry.overflow).toBeLessThanOrEqual(2);

        const firstPath = next.getByRole('link').first();
        await firstPath.focus();
        await expect(firstPath).toBeFocused();
      }
    });
  }
}
