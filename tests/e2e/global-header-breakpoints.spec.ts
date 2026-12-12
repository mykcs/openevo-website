import { expect, test } from '@playwright/test';

const route = '/research/seed-openevo/study/results/';

test('desktop navigation is available without clipping in both themes', async ({ page }) => {
  const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  for (const theme of ['light', 'dark']) {
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    await expect(page.locator('.desktop-nav')).toBeVisible();
    await expect(page.locator('[data-menu-toggle]')).toBeHidden();
    await expect(page.locator('[data-mobile-menu]')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  }
});

test('keyboard navigation leaves the disclosure and reaches the article without trapping scroll', async ({ page }) => {
  await page.goto(route, { waitUntil: 'domcontentloaded' });
  for (const theme of ['light', 'dark']) {
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    const menu = page.locator('[data-resource-menu]');
    const trigger = menu.locator('summary');
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(menu.locator('.resource-menu__panel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(menu.locator('.resource-menu__panel')).toBeHidden();
    await page.locator('.skip-link').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
    await expect(page.locator('html')).not.toHaveClass(/mobile-nav-open/);
  }
});
