import { desktopViewport } from './device-profiles';
import { expect, test } from '@playwright/test';
import { SITE_READER_CONTRACTS, type ReaderAttentionMode } from '../../src/data/siteReaderContracts';
import { persistJsonAttachment } from './evidence-json';

const firstViewportMessageFits = (box: { y: number; height: number } | null, height: number) =>
  box !== null && box.y < height && box.y + box.height <= height + 2;

const viewports = [
  { name: 'desktop', ...desktopViewport },
] as const;

const defaultBudgets: Record<ReaderAttentionMode, { maxInteractive: number; maxHeadings: number; maxTextChars: number }> = {
  focus: { maxInteractive: 12, maxHeadings: 4, maxTextChars: 1_300 },
  choice: { maxInteractive: 14, maxHeadings: 4, maxTextChars: 1_400 },
  reference: { maxInteractive: 14, maxHeadings: 5, maxTextChars: 1_500 },
  operational: { maxInteractive: 14, maxHeadings: 5, maxTextChars: 1_500 },
  narrative: { maxInteractive: 16, maxHeadings: 5, maxTextChars: 1_700 },
  comparison: { maxInteractive: 16, maxHeadings: 5, maxTextChars: 1_700 },
};

for (const theme of ['light','dark'] as const) {
  test(`exploration keeps all five orientation answers in the desktop screen: ${theme}`,async({page},info)=>{
    await page.setViewportSize(desktopViewport);
    await page.addInitScript(value=>localStorage.setItem('atlas-theme',value),theme);
    await page.goto('/research/seed-openevo/study/capability-exploration/openevo-2-0/exploration/',{waitUntil:'domcontentloaded'});
    await page.evaluate(()=>document.fonts.ready);
    const orientation=page.locator('[data-research-orientation]');
    const answers=orientation.locator('[data-orientation-field] dd');
    await expect(answers).toHaveCount(5);
    for(const answer of await answers.all()){
      await expect(answer).toBeVisible();
      const box=await answer.boundingBox();
      expect(box!.y+box!.height).toBeLessThanOrEqual(desktopViewport.height + 2);
      expect(await answer.evaluate(node=>parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(14);
    }
    const box=await orientation.boundingBox();
    expect(box!.y+box!.height).toBeLessThanOrEqual(desktopViewport.height + 2);
    await page.screenshot({path:info.outputPath('exploration-first-screen.png'),animations:'disabled'});
  });
  test(`Gated Delta continuation is usable without competing with the introduction: ${theme}`,async({page},info)=>{
    await page.setViewportSize(desktopViewport);
    await page.addInitScript(value=>localStorage.setItem('atlas-theme',value),theme);
    await page.goto('/research/seed-openevo/study/capability-exploration/gated-delta-sd-lora/',{waitUntil:'domcontentloaded'});
    await page.evaluate(()=>document.fonts.ready);
    const continuation=page.locator('.gds-hero__history a');
    await expect(continuation).toBeVisible();
    const intro = page.locator('.gds-hero');
    const chapter = page.locator('#recurrence-title');
    await expect(intro).toBeVisible();
    await expect(chapter).toBeVisible();
    const link = (await continuation.boundingBox())!;
    const hero = (await intro.boundingBox())!;
    const boundary = (await intro.locator('.gds-hero__boundary').boundingBox())!;
    expect(link.height, 'history continuation target').toBeGreaterThanOrEqual(44);
    expect(link.y).toBeGreaterThanOrEqual(boundary.y + boundary.height - 1);
    expect(link.y + link.height).toBeLessThanOrEqual(desktopViewport.height);
    expect(hero.y + hero.height).toBeLessThanOrEqual(desktopViewport.height);
    const gap = await page.locator('.gds-page > .gds-hero ~ #recurrence').evaluate(node => parseFloat(getComputedStyle(node).paddingBlockStart));
    expect(gap, 'a full section break separates the derivation').toBeGreaterThanOrEqual(48);
    expect((await chapter.boundingBox())!.y).toBeGreaterThanOrEqual(hero.y + hero.height + gap - 1);
    const titleSize = await intro.locator('h1').evaluate(node => parseFloat(getComputedStyle(node).fontSize));
    expect(await chapter.evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBeLessThan(titleSize);
    await page.screenshot({path:info.outputPath('gated-delta-first-screen.png'),animations:'disabled'});
  });
}

for (const viewport of viewports) {
  test(`site reader contracts stay visible in the ${viewport.name} first screen`, async ({ page }, info) => {
    // This case visits every route contract, including hydration settlement.
    // Allow the complete walk on cloud WebKit; reader budgets below stay fixed.
    test.setTimeout(600_000);
    await page.setViewportSize(desktopViewport);
    const failures: string[] = [];

    for (const contract of SITE_READER_CONTRACTS) {
      const previousFailures = failures.length;
      const response = await page.goto(contract.samplePath, { waitUntil: 'domcontentloaded' });
      if (!response) {
        failures.push(`${contract.id}: no response for ${contract.samplePath}`);
        continue;
      }
      if (response.status() >= 500) failures.push(`${contract.id}: HTTP ${response.status()}`);
      try {
        await page.waitForLoadState('networkidle', { timeout: 5_000 });
      } catch {
        // Hydrated pages may retain background work; two animation frames below
        // still prevent us from measuring the pre-layout DOMContentLoaded state.
      }
      await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));

      if (contract.redirectsTo) {
        try {
          await page.waitForURL((url) => url.pathname.endsWith(contract.redirectsTo!), { timeout: 5_000 });
          await page.waitForLoadState('networkidle', { timeout: 5_000 });
          if (contract.firstViewportSelector) await page.locator(contract.firstViewportSelector).waitFor({ state: 'visible', timeout: 5_000 });
          await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
        } catch {
          failures.push(`${contract.id}: compatibility redirect did not settle on its target`);
        }
      }

      const body = page.locator('body');
      const renderedId = await body.getAttribute('data-reader-contract-id');
      const renderedMode = await body.getAttribute('data-reader-attention-mode');
      if (contract.redirectsTo) {
        const target = SITE_READER_CONTRACTS.find((row) => row.samplePath === contract.redirectsTo || row.sourceRoute === contract.redirectsTo);
        if (!page.url().includes(contract.redirectsTo)) failures.push(`${contract.id}: compatibility route did not reach ${contract.redirectsTo}`);
        if (target && renderedId !== target.id) failures.push(`${contract.id}: redirect rendered ${renderedId} instead of target ${target.id}`);
      } else {
        if (renderedId !== contract.id) failures.push(`${contract.id}: rendered contract id mismatch`);
        if (renderedMode !== contract.attentionMode) failures.push(`${contract.id}: rendered attention mode mismatch`);
      }

      if (!contract.redirectsTo) {
        const h1 = page.locator('#main-content h1').first();
        if (await h1.count() !== 1 || !(await h1.isVisible())) {
          failures.push(`${contract.id}: primary h1 is not visible`);
        } else {
          const box = await h1.boundingBox();
          const text = (await h1.textContent())?.trim() ?? '';
          if (!text) failures.push(`${contract.id}: primary h1 is empty`);
          if (!box || box.y < 0 || box.y > viewport.height * 0.82) failures.push(`${contract.id}: h1 starts too late for the first screen (${box?.y ?? 'no box'}px)`);
        }
      } else if (!contract.firstViewportSelector) {
        failures.push(`${contract.id}: compatibility redirect needs a target first-viewport selector`);
      }

      if (contract.firstViewportSelector) {
        const candidates = page.locator(contract.firstViewportSelector);
        let primary = null;
        for (let index = 0; index < await candidates.count(); index += 1) {
          const candidate = candidates.nth(index);
          if (await candidate.isVisible()) { primary = candidate; break; }
        }
        if (!primary) {
          failures.push(`${contract.id}: declared first-viewport message is not visible`);
        } else {
          const box = await primary.boundingBox();
          if (!firstViewportMessageFits(box, viewport.height)) failures.push(`${contract.id}: declared first-viewport message falls below the first screen; geometry=${JSON.stringify(box)}`);
        }
      }

      if (!contract.redirectsTo) {
        const metrics = await page.evaluate((id) => {
          const root = document.querySelector('#main-content');
          if (!root) throw new Error('Missing primary reading region');

          const inFirstScreen = (el: Element) => {
            const closedDetails = el.closest('details:not([open])');
            if (closedDetails) {
              const summary = closedDetails.querySelector(':scope > summary');
              if (!summary || !summary.contains(el)) return false;
            }
            const rect = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            const visibleHeight = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0);
            const meaningfulVisibleHeight = Math.min(12, Math.max(2, rect.height * 0.25));
            return rect.width > 0
              && rect.height > 0
              && visibleHeight >= meaningfulVisibleHeight
              && style.display !== 'none'
              && style.visibility !== 'hidden'
              && Number.parseFloat(style.opacity || '1') > 0;
          };

          const interactiveElements = [...root.querySelectorAll('a,button,input:not([type="hidden"]),select,textarea,summary')].filter(inFirstScreen);
          // A taller screen can show a separate, lower-priority group after
          // the introduction. Count all controls. Only the named owner can
          // account for a second group, with a bounded size and late placement.
          const secondary: Record<string, [string, number]> = {
            development: ['.system-boundary > a[href^="https://"]', 2],
            'models-index': ['.models-research-model > a[href*="/models/"]', 1],
            'papers-index': ['#paper-browser .paper-explorer-toolbar > label > :is(input,select)', 5],
            'study-openevo-methods': ['nav.evo-article__toc[aria-label] > ol > li > a[href^="#"]', 6],
            'study-advisor-ten': ['nav.evo-article__toc[aria-label] > ol > li > a[href^="#"]', 6],
            'study-parameter-memory-results': ['details[data-advisor-evidence-details]:not([open]) > summary', 1],
            'capability-sd-lora-bounded-state': ['nav.bounded__links[aria-label] > a, p.bounded__next-question > a', 4],
          };
          const group = secondary[id];
          const secondaryControls = group ? interactiveElements.filter(el => {
            if (!el.matches(group[0]) || el.getBoundingClientRect().top < innerHeight * 0.8) return false;
            if (el.matches('input,select')) return Boolean(el.closest('label')?.textContent?.trim());
            const href = el.getAttribute('href');
            if (href?.startsWith('#') && !document.getElementById(href.slice(1))) return false;
            return Boolean(el.textContent?.trim());
          }) : [];
          const interactive = interactiveElements.length;
          const secondaryCount = secondaryControls.length;
          const secondaryLimit = group?.[1] ?? 0;
          const interactiveTargets = interactiveElements.map((el) => ({
            text: el.textContent?.replace(/\s+/g, ' ').trim().slice(0, 70) ?? '',
            href: el.getAttribute('href') ?? '',
            tag: el.tagName,
            y: Math.round(el.getBoundingClientRect().top),
          }));
          const primaryHeading = root.querySelector('h1');
          const primaryHeadingSize = primaryHeading ? Number.parseFloat(getComputedStyle(primaryHeading).fontSize) : 0;
          const headingElements = [...root.querySelectorAll('h1,h2,h3')].filter((el) => {
            if (!inFirstScreen(el)) return false;
            if (el.tagName === 'H1') return true;
            const rect = el.getBoundingClientRect();
            const fontSize = Number.parseFloat(getComputedStyle(el).fontSize);
            // A later chapter may naturally peek into the bottom of the
            // viewport. It only competes with the first-screen task when it arrives
            // before the final fifth or carries equal/greater visual weight than H1.
            // This preserves the attention budget without incentivizing fake spacer/min-height hacks.
            return rect.top < innerHeight * 0.8 || fontSize >= primaryHeadingSize;
          });
          const headings = headingElements.length;
          // The next chapter is subordinate only if its own title renders
          // below the introduction and at a smaller size than its parent.
          const subordinate = id === 'guide'
            ? root.querySelector('#agent-run .agent-bridge .bridge-steps > li:first-child h3')
            : id === 'capability-gated-delta' ? root.querySelector('#recurrence-title') : null;
          const parentTitle = id === 'guide' ? root.querySelector('#agent-bridge-title') : primaryHeading;
          const nestedTitle = subordinate && parentTitle && headingElements.includes(subordinate)
            && subordinate.getBoundingClientRect().top >= parentTitle.getBoundingClientRect().bottom + 48
            && subordinate.getBoundingClientRect().top >= innerHeight * 0.7
            && parseFloat(getComputedStyle(subordinate).fontSize) < parseFloat(getComputedStyle(parentTitle).fontSize)
            ? 1 : 0;
          const headingTargets = headingElements.map(el => ({
            text: el.textContent?.trim().slice(0, 80),
            y: el.getBoundingClientRect().top,
            size: getComputedStyle(el).fontSize,
          }));
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          let textChars = 0;
          while (walker.nextNode()) {
            const node = walker.currentNode as Text;
            const text = node.textContent?.replace(/\s+/g, ' ').trim() ?? '';
            if (!text) continue;
            const parent = node.parentElement;
            if (!parent || !inFirstScreen(parent)) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            const rect = range.getBoundingClientRect();
            if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight) continue;
            if (rect.top >= 0 && rect.bottom <= innerHeight) {
              textChars += text.length;
              continue;
            }
            // A text node can span many lines below the fold. Measure only
            // the painted characters crossing the viewport, including any
            // partially visible line. Keep the same whitespace normalization.
            let visibleText = '';
            let offset = 0;
            for (const glyph of node.data) {
              range.setStart(node, offset);
              offset += glyph.length;
              range.setEnd(node, offset);
              const painted = [...range.getClientRects()].some(box =>
                box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < innerHeight);
              if (painted) visibleText += glyph;
            }
            textChars += visibleText.replace(/\s+/g, ' ').trim().length;
          }
          return { interactive, secondaryCount, secondaryLimit, headings, nestedTitle, textChars, interactiveTargets, headingTargets };
        }, contract.id);

        const budget = contract.firstViewportBudget ?? defaultBudgets[contract.attentionMode];
        if (metrics.secondaryCount > metrics.secondaryLimit || metrics.interactive - metrics.secondaryCount > budget.maxInteractive) failures.push(`${contract.id}: ${metrics.interactive} first-screen interactive targets exceed grouped budgets (primary ${budget.maxInteractive}, secondary ${metrics.secondaryCount}/${metrics.secondaryLimit}); visible=${JSON.stringify(metrics.interactiveTargets)}`);
        if (metrics.headings - metrics.nestedTitle > budget.maxHeadings) failures.push(`${contract.id}: ${metrics.headings} first-screen headings exceed primary budget ${budget.maxHeadings}; visible=${JSON.stringify(metrics.headingTargets)}`);
        if (metrics.textChars > budget.maxTextChars) failures.push(`${contract.id}: ${metrics.textChars} first-screen text characters exceed budget ${budget.maxTextChars}`);
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
      if (overflow) failures.push(`${contract.id}: page-level horizontal overflow`);
      if (failures.length > previousFailures) {
        await page.screenshot({ path: info.outputPath(`${contract.id}-${viewport.name}-first-screen.png`), animations: 'disabled' });
      }
    }

    expect(failures).toEqual([]);
  });
}

for (const theme of ['light', 'dark'] as const) for (const variant of ['bounded-effective-state-gdr', 'sd-lora-scaling', 'q17-directapply-analysis'] as const) {
  test(`research result remains in the first viewport: ${variant} ${theme}`, async ({ page }, info) => {
    await page.setViewportSize(desktopViewport);
    await page.addInitScript(mode => localStorage.setItem('atlas-theme', mode), theme);
    await page.goto(`/research/seed-openevo/study/capability-exploration/${variant}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const selector = variant === 'sd-lora-scaling' ? '.scaling-hero__result' : variant === 'q17-directapply-analysis' ? '.q17-analysis__hero' : '[data-gdr-first-result]';
    const message = page.locator(selector);
    const before = await message.boundingBox();
    expect(firstViewportMessageFits(before, desktopViewport.height)).toBe(true);
    await page.screenshot({ path: info.outputPath('first-viewport-result.png') });
    const legacy = await page.addStyleTag({ content: variant === 'q17-directapply-analysis'
      ? '.research-route-context[data-reader-route="q17-directapply-analysis"] [data-reader-purpose]{max-width:50px!important}'
      : variant === 'sd-lora-scaling'
      ? '.scaling-hero h1{max-width:4ch!important;font-size:clamp(2.25rem,8vw,6rem)!important;line-height:.98!important}'
      : '.paper{padding-top:34px!important}.paper h1{font-size:100px!important;max-width:10ch!important;line-height:1.04!important}' });
    let broken;
    let injectedHeading;
    try {
      if (variant === 'sd-lora-scaling') {
        injectedHeading = await page.locator('.scaling-hero h1').evaluate(node => {
          const css = getComputedStyle(node), box = node.getBoundingClientRect();
          return { size: parseFloat(css.fontSize), measure: css.maxWidth, width: box.width, height: box.height };
        });
        expect(injectedHeading.size).toBeGreaterThan(60);
      }
      broken = await message.boundingBox();
      expect(firstViewportMessageFits(broken, desktopViewport.height)).toBe(false);
      if (variant === 'sd-lora-scaling') expect(broken!.y + broken!.height).toBeGreaterThan(desktopViewport.height);
      await page.screenshot({ path: info.outputPath('first-viewport-layout-negative.png') });
    } finally { await legacy.evaluate(node => node.parentNode?.removeChild(node)); }
    const restored = await message.boundingBox();
    expect(firstViewportMessageFits(restored, desktopViewport.height)).toBe(true);
    await persistJsonAttachment(info, 'first-viewport-result.json', { body: Buffer.from(JSON.stringify({ variant, theme, selector, viewport: desktopViewport, before, broken, restored, injectedHeading, negativeKind: variant === 'q17-directapply-analysis' ? 'constrained purpose column' : variant === 'sd-lora-scaling' ? 'legacy heading size with a constrained 4ch title measure' : 'legacy heading geometry', negativeRejected: true })), contentType: 'application/json' });
  });
}


test('Study keeps all child destinations usable through native disclosures', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/research/seed-openevo/study/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-experiment-primary]')).toHaveCount(7);
  const details = page.locator('[data-experiment-details]');
  await expect(details).toHaveCount(7);
  for (const detail of await details.all()) {
    await expect(detail).not.toHaveAttribute('open', '');
    const primaryHref = await detail.locator('..').locator('[data-experiment-primary]').getAttribute('href');
    await detail.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(detail).toHaveAttribute('open', '');
    const children = detail.locator('.experiment-children a');
    expect(await children.count()).toBeGreaterThan(0);
    for (const link of await children.all()) {
      await expect(link).toBeVisible();
      expect(await link.getAttribute('href')).not.toBe(primaryHref);
    }
    await detail.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(detail).not.toHaveAttribute('open', '');
  }
  await expect(page.locator('.experiment-mobile-featured')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
});


test('Study desktop keeps the three SD-LoRA acceleration entries grouped and shows Effective-State as a separate formal successor', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  for (const route of ['/research/seed-openevo/study/']) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    const directApply = page.locator('[data-experiment-primary="directapply-1p7b"]').locator('..').locator('..');
    await directApply.locator('[data-experiment-details] > summary').click();
    const expectedGroupLabel = 'SD-LoRA 加速';
    const group = directApply.locator('.experiment-child-group').filter({ hasText: expectedGroupLabel });
    await expect(group).toHaveCount(1);
    await expect(group.locator(':scope > strong')).toHaveText(expectedGroupLabel);
    const links = group.locator(':scope > ul a');
    await expect(links).toHaveCount(3);
    await expect(links.nth(0)).toContainText('两条路线说明');
    await expect(links.nth(0)).toHaveAttribute('href', '/research/seed-openevo/study/capability-exploration/sd-lora-history/');
    await expect(links.nth(1)).toContainText('Stable Reduction');
    await expect(links.nth(2)).toContainText('Bounded Online Recurrence');

    const formalSuccessor = directApply.getByRole('link', { name: /后继三组对比：普通 \/ Bounded \/ β-gating（α 固定为 1）/ });
    await expect(formalSuccessor).toHaveCount(1);
    await expect(formalSuccessor).toHaveAttribute('href', '/research/seed-openevo/study/capability-exploration/bounded-effective-state-gdr/');
    expect(await formalSuccessor.evaluate((link) => Boolean(link.closest('.experiment-child-group')))).toBe(false);

    const boundedExperiment = page.locator('[data-experiment-primary="bounded-effective-state-1p7b"]');
    await expect(boundedExperiment).toHaveCount(1);
    await expect(boundedExperiment).toBeVisible();
    await expect(boundedExperiment).toHaveAttribute('href', '/research/seed-openevo/study/capability-exploration/bounded-effective-state-gdr/');

    const geometry = await group.evaluate((element) => {
      const label = element.querySelector(':scope > strong')?.getBoundingClientRect();
      const branchLinks = [...element.querySelectorAll(':scope > ul a')].map((link) => link.getBoundingClientRect());
      return label ? { labelX: label.x, branchX: branchLinks.map((box) => box.x) } : null;
    });
    expect(geometry).not.toBeNull();
    expect(geometry!.branchX.every((x) => x >= geometry!.labelX + 8)).toBe(true);
  }
});


test('briefing preserves the 1280×720 slide and its internal geometry without horizontal overflow', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/research/seed-openevo/study/briefing/#capacity-diagnostic', { waitUntil: 'networkidle' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
  const desktopSlide = page.locator('#capacity-diagnostic');
  await expect(desktopSlide).toHaveCSS('width', '1280px');
  await expect(desktopSlide).toHaveCSS('height', '720px');
  const desktop = await desktopSlide.boundingBox();
  expect(desktop).not.toBeNull();
  expect(desktop!.width).toBe(1280);
  expect(desktop!.height).toBe(720);
  const desktopScale = await page.evaluate(() => {
    const deck = document.querySelector('[data-testid="progress-briefing"]');
    const inner = document.querySelector('#capacity-diagnostic .slide-inner');
    if (!deck || !inner) return null;
    const style = getComputedStyle(inner);
    const matrix = new DOMMatrixReadOnly(style.transform);
    return {
      viewport: innerWidth,
      deckScale: Number.parseFloat(getComputedStyle(deck).getPropertyValue('--deck-scale')),
      cssWidth: Number.parseFloat(style.width),
      cssHeight: Number.parseFloat(style.height),
      transformX: matrix.a,
      transformY: matrix.d,
    };
  });
  expect(desktopScale).not.toBeNull();
  expect(desktopScale!.viewport).toBe(desktopViewport.width);
  expect(desktopScale!.deckScale).toBe(1);
  expect(desktopScale!.cssWidth).toBe(1280);
  expect(desktopScale!.cssHeight).toBe(720);
  expect(desktopScale!.transformX).toBe(1);
  expect(desktopScale!.transformY).toBe(1);


});

for(const width of [desktopViewport.width])for(const theme of ['light','dark'] as const){
  test(`same-panel first result retains every completed route and comparison boundary ${width} ${theme}`,async({page},info)=>{
    const height = desktopViewport.height;
    await page.setViewportSize(desktopViewport);await page.addInitScript(mode=>localStorage.setItem('atlas-theme',mode),theme);
    await page.goto('/research/seed-openevo/study/capability-exploration/bounded-effective-state-gdr/',{waitUntil:'networkidle'});
    const result=page.locator('[data-gdr-first-result]');
    for(const row of [
      {id:'directApply',label:'普通 OpenEVO',score:'60.72',exact:'50/128'},
      {id:'off',label:'OpenEVO + Bounded Online Recurrence',score:'45.98',exact:'32/128'},
      {id:'on',label:'OpenEVO + Bounded Online Recurrence + β-gating（α 固定为 1）',score:'20.77',exact:'10/128'},
    ]){const entry=result.locator(`[data-gdr-final-row="${row.id}"]`);await expect(entry.locator('dt')).toHaveText(row.label);await expect(entry.locator('dd strong')).toHaveText(row.score);await expect(entry.locator('dd')).toContainText(row.exact);}
    for(const boundary of ['同一冻结 128 题 Final','普通 OpenEVO 是历史前驱','预注册对照仅为 Bounded 与 + β-gating','训练分数另列','SEED 是外部论文参考','动态 α + β 尚未运行'])await expect(result).toContainText(boundary);
    expect(firstViewportMessageFits(await result.boundingBox(),height)).toBe(true);
    await page.screenshot({path:info.outputPath('same-panel-first-result.png')});
    const full=page.locator('.paper-table-wrap--hero');await full.scrollIntoViewIfNeeded();await expect(full.locator('tbody tr')).toHaveCount(5);
  });
}


// This site currently builds only the zh locale (astro.config.mjs); the
// archived /en/ route is a 404 and must not be used as a live Flow witness.
// Exercise the real published route in both themes.
for (const { width, theme } of [
  { ...desktopViewport, theme: 'dark' },
  { ...desktopViewport, theme: 'light' },
] as const) {
  test(`Flow model row opens its canonical setup by keyboard (zh, ${width}, ${theme})`, async ({ page }) => {
    await page.setViewportSize(desktopViewport);
    await page.addInitScript(value => localStorage.setItem('atlas-theme', value), theme);
    await page.goto('/research/seed-openevo/flow/');
    const modelLink = page.locator('#questions .object-map__row').first().getByRole('link', { name: /Qwen2[.]5-3B-Instruct/ });
    await expect(modelLink).toHaveCount(1);
    await expect(modelLink).toHaveAttribute('href', '/models/qwen2-5-3b-instruct/#experiment-setup');
    await modelLink.focus();
    await expect(modelLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/models\/qwen2-5-3b-instruct\/#experiment-setup$/);
    await expect(page.locator('[data-seed-openevo-experiment-setup]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  });
}
