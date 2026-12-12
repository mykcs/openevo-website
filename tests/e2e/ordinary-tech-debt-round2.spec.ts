import { desktopViewport } from './device-profiles';
import { expect, test } from '@playwright/test';

test('long-page outline has real geometry and navigates to a heading', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/research/seed-openevo/study/capability-exploration/mechanism-1-0/');
  const outline = page.locator('[data-page-outline]');
  await expect(outline).toBeVisible();
  await outline.locator('summary').click();
  const firstLink = outline.locator('a').first();
  await expect(firstLink).toBeVisible();
  await expect(firstLink).toHaveCSS('display', 'block');
  expect((await firstLink.boundingBox())?.width ?? 0).toBeGreaterThan(20);
  expect((await firstLink.innerText()).trim().length).toBeGreaterThan(1);
  const target = await firstLink.getAttribute('data-outline-target');
  await firstLink.press('Enter');
  await expect(page.locator('[id=' + JSON.stringify(target) + ']')).toBeFocused();
  await expect(page).toHaveURL(new RegExp(`#${target}$`));
  await expect(firstLink).toHaveAttribute('aria-current', 'location');
});

test('does not mount the global quick-view shell on unrelated routes', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.global-quick-view')).toHaveCount(0);
  await page.goto('/families/');
  await expect(page.locator('.global-quick-view')).toHaveCount(1);
});

test('route-scoped global quick view still works from the family timeline', async ({ page }) => {
  await page.goto('/families/');
  const trigger = page.locator('.tree-quick-view').first();
  await trigger.scrollIntoViewIfNeeded();
  await expect(trigger).toBeVisible();
  await trigger.click();
  const dialog = page.locator('.global-quick-view');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('open', '');
});

test('paper-detail quick view hydrates on visibility and opens the shared dialog for recorded model roles', async ({ page }) => {
  await page.goto('/papers/agentbench/');
  const island = page.locator('astro-island[component-export="PaperRoleDiagram"]');
  const trigger = page.locator('.role-model-quick-view').first();
  await trigger.scrollIntoViewIfNeeded();
  await expect(trigger).toBeVisible();
  await expect(trigger).toHaveText(/快速查看|Quick view/);
  // This case exercises the hydrated React path. Wait on Astro's actual
  // hydration boundary instead of racing `client:visible`. The next test
  // deliberately aborts that island and keeps the pre-hydration first-click
  // bridge as a separate fail-closed contract.
  await expect(island).not.toHaveAttribute('ssr', '');
  await trigger.click();
  await expect(page.locator('.global-quick-view')).toBeVisible();
});

test('paper quick-view first click survives before the visible React island hydrates', async ({ page }) => {
  await page.route(/\/PaperRoleDiagram\.[^/]+\.js$/, (route) => route.abort());
  await page.goto('/papers/agentbench/', { waitUntil: 'domcontentloaded' });

  const island = page.locator('astro-island[component-export="PaperRoleDiagram"]');
  const trigger = page.locator('.role-model-quick-view').first();
  await trigger.scrollIntoViewIfNeeded();
  await expect(trigger).toBeVisible();
  await expect(island).toHaveAttribute('ssr', '');

  await trigger.evaluate((button: HTMLButtonElement) => button.click());
  const dialog = page.locator('#global-model-quick-view');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('open', '');
});

test('Landscape enables controls when the visible island is ready', async ({ page }) => {
  await page.goto('/landscape/');
  await expect(page.locator('.landscape-learning-list')).toBeVisible();
  const fullView = page.getByRole('button', { name: '完整视图' });
  await fullView.scrollIntoViewIfNeeded();
  await expect(page.locator('.landscape-controls')).toHaveAttribute('aria-busy', 'false');
  const layout = await page.locator('.landscape-controls').evaluate((node) => {
    const style = getComputedStyle(node);
    return { display: style.display, border: style.borderTopWidth, padding: style.paddingTop };
  });
  expect(layout).toEqual({ display: 'flex', border: '0px', padding: '0px' });
  await expect(fullView).toBeEnabled();
  await fullView.click();
  await expect(page.locator('.landscape-view-note')).toBeVisible();
});
