import { desktopViewport } from './device-profiles';
import { expect, test } from '@playwright/test';

test('homepage leads with the research workspace entry and an accessible theme toggle', async ({ page }) => {
  await page.goto('./');

  // V2 首页：任务入口 CTA 指向研究工作台，三条研究路径可见。
  await expect(page.getByRole('link', { name: '开始设计实验' })).toHaveAttribute('href', /\/workspace\/$/);
  await expect(page.getByRole('heading', { name: '按你的复现目标选路径' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '从场景直接开始' })).toBeVisible();
  await expect(page.locator('a.scenario-card').first()).toHaveAttribute('href', /\/workspace\/\?v=2/);

  const themeToggle = page.locator('[data-theme-toggle]').first();
  const before = await themeToggle.getAttribute('aria-pressed');
  await themeToggle.click();
  await expect(themeToggle).toHaveAttribute('aria-pressed', before === 'true' ? 'false' : 'true');
});

test('persistent browser state hydrates without React console errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('atlas-compare', JSON.stringify(['qwen3-8b', 'gpt-oss-20b']));
    localStorage.setItem('atlas-candidates', JSON.stringify(['qwen3-8b']));
  });
  await page.goto('./');

  await expect(page.locator('.compare-tray')).toBeVisible();
  await expect.poll(() => [...consoleErrors, ...pageErrors]).toEqual([]);
});

test('landscape prototype loads both code-split chart engines', async ({ page }) => {
  await page.goto('landscape/');

  await expect(page.locator('#landscape-learning-title')).toBeVisible();
  await expect(page.locator('.landscape-chart')).toHaveCount(0);
  await page.getByRole('button', { name: /完整视图|Full view/ }).click();
  await expect(page.locator('.landscape-chart svg')).toBeVisible();
  await page.getByRole('button', { name: 'D3', exact: true }).click();
  await expect(page.locator('.landscape-d3 svg')).toBeVisible();
});

test('model explorer exposes quick filters and a comparison entry point', async ({ page }) => {
  await page.goto('models/');

  const rlFilter = page.getByRole('button', { name: '适合 RL', exact: true });
  await expect(rlFilter).toHaveAttribute('aria-pressed', 'false');
  await rlFilter.click();
  await expect(rlFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/\/models\/\?rl=true$/);
  await expect(page.locator('.model-card')).not.toHaveCount(0);
  await expect(page.locator('.active-filter-chip').first()).toContainText('适合 RL');

  await page.getByRole('tab', { name: '数据', exact: true }).click();
  await expect(page.locator('.model-data-table')).toBeVisible();
  await page.getByRole('tab', { name: '时间线', exact: true }).click();
  await expect(page.locator('.model-timeline')).toBeVisible();
  await page.getByRole('tab', { name: '决策', exact: true }).click();

  const compareLink = page.locator('.model-card').first().getByRole('link', { name: /加入模型对比/ });
  await expect(compareLink).toHaveAttribute('href', /\/compare\/\?models=.+/);
});

test('comparison restores selected models, groups fields, and filters differences', async ({ page }) => {
  await page.goto('compare/?models=qwen3-8b,gpt-oss-20b');

  await expect(page.locator('.picker-item input:checked')).toHaveCount(2);
  await expect(page.locator('.comparison-group')).toHaveCount(10);
  const allRows = page.locator('.comparison-table tbody tr:not(.comparison-group)');
  const allRowCount = await allRows.count();

  const onlyDifferences = page.getByRole('checkbox', { name: '只看差异' });
  await onlyDifferences.check();
  await expect.poll(() => allRows.count()).toBeLessThan(allRowCount);
  await page.getByRole('checkbox', { name: '只看影响研究选择' }).check();
  await expect(page).toHaveURL(/impact=1/);
  await expect(page.getByRole('button', { name: '复制 Markdown' })).toBeVisible();
  await expect(page.getByRole('button', { name: '下载 CSV' })).toBeVisible();

  const extraModel = page.locator('.picker-item').filter({ hasText: 'GPT-5.2' }).locator('input');
  await extraModel.check();
  await expect(page).toHaveURL(/gpt-5-2/);
});

test('English routes preserve root deployment and active navigation state', async ({ page }) => {
  await page.goto('en/models/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.desktop-nav a[aria-current="page"]')).toHaveText('Models');
  await expect(page.getByRole('link', { name: 'Switch to Chinese' })).toHaveAttribute('href', '/models/');
});

test('English workspace exposes the same task builder shell', async ({ page }) => {
  await page.goto('en/workspace/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: /persistent research workbench/i }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: '1. Research goal' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Strict reproduction' })).toBeVisible();
});

test('model detail leads with research summary and access ladder', async ({ page }) => {
  await page.goto('models/qwen3-8b/');

  await expect(page.locator('.research-summary')).toBeVisible();
  await expect(page.locator('.access-ladder')).toBeVisible();
  await expect(page.locator('.claim-evidence-panel')).toBeVisible();
  await expect(page.locator('.claim-row').first()).toBeVisible();
  await expect(page.locator('.access-ladder-step')).toHaveCount(6);
  await expect(page.locator('body')).not.toContainText('architecture.active_parameters_b');
  await expect(page.locator('body')).not.toContainText('research.verl_recipe_available');
  await expect(page.locator('body')).not.toContainText('openness.weights_available');
});

test('model detail renders field claims when source links exist', async ({ page }) => {
  await page.goto('models/kimi-k3/');

  await expect(page.locator('.claim-evidence-panel')).toBeVisible();
  await expect(page.locator('.claim-row').first()).toBeVisible();
  await expect(page.locator('.claim-level').first()).toContainText(/一手来源|first-party/i);
  await expect(page.locator('.semantic-status').first()).toBeVisible();
  await expect(page.locator('body')).not.toContainText('access.api_status');
});

test('semantic unknowns stay explicit, explained, and bilingual', async ({ page }) => {
  await page.goto('models/qwen3-8b/');

  const unresolved = page.locator('.semantic-status[data-semantic-status="not_verified"]').first();
  await expect(unresolved).toBeVisible();
  await expect(unresolved).toHaveAttribute('title', /需要补充一手来源|add first-party evidence/i);
  await expect(unresolved).toHaveAttribute('aria-label', /尚未核验|Not verified/i);
  await expect(page.locator('.semantic-status-legend')).toBeVisible();
  await expect(page.locator('.semantic-status-legend [data-semantic-status="not_disclosed"]')).toContainText('官方未公开');
  await expect(page.locator('body')).not.toContainText('not_verified');

  await page.goto('data-status/');
  await expect(page.locator('.semantic-status[data-semantic-status="not_reported"]').first()).toHaveAttribute('title', /不是 false|not false/i);
  await expect(page.locator('.semantic-status-legend [data-semantic-status="unavailable"]')).toBeVisible();
});

test('paper detail starts a research mode and shows recorded role topology', async ({ page }) => {
  await page.goto('papers/agentbench/');

  await expect(page.locator('.reproduction-summary')).toBeVisible();
  await expect(page.locator('.reproduction-summary')).toContainText('尚未核验');
  await expect(page.locator('.paper-role-diagram')).toBeVisible();
  await expect(page.locator('.role-node').first()).toBeVisible();
  const strictLink = page.getByRole('link', { name: '严格复现' });
  await expect(strictLink).toHaveAttribute('href', /workspace\/\?v=2&mode=strict&paper=agentbench/);
  await expect(page.locator('body')).not.toContainText('paper.models');
});

test('SEED paper teaches newcomers and carries a method task into the workbench', async ({ page }) => {
  await page.goto('papers/seed/');

  await expect(page.getByRole('heading', { name: '第一次读 SEED？从这里开始' })).toBeVisible();
  await expect(page.locator('.learning-track')).toHaveCount(3);
  await expect(page.getByRole('link', { name: '理解机制' })).toHaveAttribute('href', '#learning-track-learn');
  await expect(page.locator('#learning-track-strict')).toContainText('8×A800 80GB');
  const methodLink = page.getByRole('link', { name: '打开方法复现工作台' });
  await expect(methodLink).toHaveAttribute('href', /workspace\/\?v=2&mode=method&paper=seed&model=qwen2-5-3b-instruct&role=actor/);
  await methodLink.click();
  await expect(page).toHaveURL(/workspace\/\?v=2&mode=method&paper=seed/);
  await expect(page.getByRole('button', { name: '方法复现' })).toHaveAttribute('aria-pressed', 'true');
});

test('SEED learning guide is fully available in English', async ({ page }) => {
  await page.goto('en/papers/seed/');

  await expect(page.getByRole('heading', { name: 'New to SEED? Start here' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Understand the mechanism' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open strict reproduction workbench' })).toHaveAttribute('href', /en\/workspace\/\?v=2&mode=strict&paper=seed/);
});

test('family page exposes timeline filters', async ({ page }) => {
  await page.goto('families/');

  await expect(page.locator('.family-timeline')).toBeVisible();
  await expect(page.getByRole('button', { name: '只看当前代' })).toBeVisible();
  await page.getByRole('button', { name: '只看当前代' }).click();
  await expect(page.getByRole('button', { name: '只看当前代' })).toHaveAttribute('aria-pressed', 'true');
});

test('global command search finds models and papers', async ({ page }) => {
  await page.goto('models/');

  await page.getByRole('button', { name: '搜索' }).click();
  const search = page.getByRole('searchbox', { name: '搜索模型、alias、厂商、家族或论文…' });
  await search.fill('qwen3-8b');
  await expect(page.locator('.command-results a').first()).toHaveAttribute('href', /models\/qwen3-8b/);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('compare tray is keyboard reachable and keeps a shareable models URL', async ({ page }) => {
  await page.goto('models/');

  const card = page.locator('.model-card').first();
  await card.getByRole('button', { name: '加入对比' }).click();
  const tray = page.locator('.compare-tray');
  await expect(tray).toBeVisible();
  const openCompare = tray.getByRole('link', { name: '打开对比' });
  await expect(openCompare).toHaveAttribute('href', /\/compare\/\?models=.+/);
  await openCompare.focus();
  await expect(openCompare).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/compare\/\?models=.+/);
});

test('resource navigation exposes the current page after opening the menu', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('compare/');

  const menu = page.locator('[data-resource-menu]');
  const toggle = menu.locator('summary');
  await toggle.press('Enter');
  const current = menu.locator('a[aria-current="page"]');
  await expect(current).toBeVisible();
  await expect(current).toHaveAttribute('href', '/compare/');
  await expect(current.locator('strong')).toHaveText('比较模型');
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
});
