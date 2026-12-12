import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { pageFileToRoute, planHostedUi } from '../../scripts/vercel-ui-plan';

describe('Vercel hosted UI gate planner', () => {
  it('selects the existing retrospective regression when its report page changes', () => {
    const plan = planHostedUi(['src/pages/research/seed-openevo/recent-challenges/index.astro']);
    expect(plan.mode).toBe('focused');
    expect(plan.routes).toEqual(['/research/seed-openevo/recent-challenges/']);
    expect(plan.specs).toContain('tests/e2e/research-retrospective.spec.ts');
    expect(plan.specs).toContain('tests/e2e/sitewide-figure-width-scope.spec.ts');
  });

  it('maps concrete Astro page files to their deployed routes', () => {
    expect(pageFileToRoute('src/pages/index.astro')).toBe('/');
    expect(pageFileToRoute('docs/archive/site-en/src/pages/en/index.astro.archive')).toBeUndefined();
    expect(pageFileToRoute('src/pages/research/seed-openevo/study/results.astro')).toBe('/research/seed-openevo/study/results/');
    expect(pageFileToRoute('docs/archive/site-en/src/pages/en/research/seed-openevo/study/results.astro.archive')).toBeUndefined();
    expect(pageFileToRoute('src/pages/models/[slug].astro')).toBeUndefined();
    expect(pageFileToRoute('src/pages/_bodies/home-v2.astro')).toBeUndefined();
  });

  it('keeps a metadata-only Results release on the active Chinese route', () => {
    const plan = planHostedUi([
      'src/pages/research/seed-openevo/study/results.astro',
    ]);

    expect(plan.mode).toBe('focused');
    expect(plan.risk).toBe('local');
    expect(plan.routes).toEqual(['/research/seed-openevo/study/results/']);
    expect(plan.specs).toContain('tests/e2e/results-mobile-overflow.spec.ts');
    expect(plan.specs).toContain('tests/e2e/results-reference-visual.spec.ts');
    expect(plan.specs).toContain('tests/e2e/open-evo-webshop-program-report.spec.ts');
  });

  it('focuses bounded explainer owners on only their real routes', () => {
    const method = planHostedUi(['src/components/research/explainer/MethodExplainers.tsx']);
    expect(method.mode).toBe('focused');
    expect(method.specs).toEqual(['tests/e2e/research-explainer-layout.spec.ts']);
    expect(method.routes).toEqual([
      '/research/seed-openevo/flow/openevo/', '/research/seed-openevo/flow/seed/',
    ]);

    const methodCss = planHostedUi(['src/styles/interactive-research-explainer-methods.css']);
    expect(methodCss.mode).toBe('focused');
    expect(methodCss.routes).toContain('/lab/');
    expect(planHostedUi(['src/components/research/explainer/MethodExplainers.tsx', 'src/styles/tokens.css']).mode).toBe('full');
  });

  it('replays PR #430 as bounded server-route coverage instead of a full-site matrix', () => {
    const plan = planHostedUi([
      'src/components/research/Lyg2171ServerOverview.astro',
      'src/lib/publicServerCopy.test.ts',
    ]);

    expect(plan.mode).toBe('focused');
    expect(plan.routes).toEqual([
      '/research/seed-openevo/flow/server/',
    ]);
    expect(plan.specs).toEqual([]);
  });

  it('replays PR #426 with docs and concrete server pages as bounded route coverage', () => {
    const plan = planHostedUi([
      'AGENTS.md',
      'docs/agents/current/scenario-trigger-registry.md',
      'docs/agents/current/server-artifact-governance-and-reclaim-sop.md',
      'docs/agents/current/server-storage-pressure-audit-sop.md',
      'src/components/research/Lyg2171ServerOverview.astro',
      'src/lib/publicServerCopy.test.ts',
      'src/pages/research/seed-openevo/flow/server.astro',
    ]);

    expect(plan.mode).toBe('focused');
    expect(plan.routes).toEqual([
      '/research/seed-openevo/flow/server/',
    ]);
  });

  it('fails closed when a bounded owner is mixed with an unrelated shared component', () => {
    const plan = planHostedUi([
      'src/components/research/Lyg2171ServerOverview.astro',
      'src/components/research/Example.astro',
    ]);
    expect(plan.mode).toBe('full');
  });

  it('replays the PR #521 mechanism-copy diff with its complete reader regression owner', () => {
    const plan = planHostedUi([
      'src/components/research/OpenEvoMechanismMap.astro',
      'docs/agents/history/2026-09-07-explorable-research-reader-repair.md',
    ]);
    expect(plan.mode).toBe('focused');
    expect(plan.routes).toEqual([
      '/research/seed-openevo/study/capability-exploration/mechanism-1-0/',
    ]);
    // This spec also registers reader-journey and research-deep-dive cases.
    // Keep it whole: do not filter down to one happy-path mechanism test.
    expect(plan.specs).toEqual(['tests/e2e/openevo-two-map.spec.ts']);
  });

  it('focuses the fixed 16:9 briefing on its active Chinese route', () => {
    const plan = planHostedUi([
      'src/components/research/SeedOpenEvoProgressBriefing.astro',
      'src/lib/seedOpenEvoProgressBriefing.test.ts',
    ]);
    expect(plan.mode).toBe('focused');
    expect(plan.risk).toBe('shared');
    expect(plan.routes).toEqual([
      '/research/seed-openevo/study/briefing/',
    ]);
    expect(plan.specs).toEqual(['tests/e2e/seed-openevo-briefing.spec.ts']);
  });

  it('keeps the briefing owner local to its active page entrypoint', () => {
    const src = new URL('../', import.meta.url);
    const importers = readdirSync(src, { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(?:astro|[cm]?[jt]sx?)$/.test(file) && !/\.(?:test|spec)\./.test(file))
      .filter((file) => /['"][^'"\n]*\/SeedOpenEvoProgressBriefing\.astro(?:\?[^'"\n]*)?['"]/.test(readFileSync(new URL(file, src), 'utf8')))
      .map((file) => `src/${file.replaceAll('\\', '/')}`)
      .sort();
    expect(importers).toEqual([
      'src/pages/research/seed-openevo/study/briefing/index.astro',
    ]);
  });

  it('keeps the mechanism map local to its active page entrypoint', () => {
    const src = new URL('../', import.meta.url);
    const importers = readdirSync(src, { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(?:astro|[cm]?[jt]sx?)$/.test(file) && !/\.(?:test|spec)\./.test(file))
      .filter((file) => /['"][^'"\n]*\/OpenEvoMechanismMap\.astro(?:\?[^'"\n]*)?['"]/.test(readFileSync(new URL(file, src), 'utf8')))
      .map((file) => `src/${file.replaceAll('\\', '/')}`)
      .sort();
    expect(importers).toEqual([
      'src/pages/research/seed-openevo/study/capability-exploration/mechanism-1-0/index.astro',
    ]);
    const owner = readFileSync(new URL('../components/research/OpenEvoMechanismMap.astro', import.meta.url), 'utf8');
    expect(owner).not.toMatch(/<script\b|is:global|:global\s*\(|<link\b/i);
    expect(owner).not.toMatch(/(?:import|@import)[^;\n]*\.css\b/);
  });

  it('keeps shared research primitives, global styling, and unknown companions full', () => {
    const owner = 'src/components/research/OpenEvoMechanismMap.astro';
    for (const companion of [
      'src/components/research/ResearchOrientation.astro',
      'src/components/research/ExperimentLifecycle.astro',
      'src/components/Header.astro',
      'src/styles/tokens.css',
      'src/data/openEvoMechanismNarrative.ts',
      'tests/e2e/openevo-two-map.spec.ts',
      'scripts/vercel-ui-plan.ts',
      '.circleci/config.yml',
    ]) expect(planHostedUi([owner, companion]).mode, companion).toBe('full');
    expect(planHostedUi([
      owner,
      ...Array.from({ length: 8 }, (_, index) => `src/pages/unrelated-${index}.astro`),
    ]).mode).toBe('full');
  });

  it('fails closed to the complete matrix for shared or global UI changes', () => {
    expect(planHostedUi(['src/components/research/Example.astro']).mode).toBe('full');
    expect(planHostedUi(['src/styles/tokens.css']).mode).toBe('full');
    expect(planHostedUi(['scripts/vercel-ui-plan.ts']).mode).toBe('full');
    expect(planHostedUi(['scripts/ci-ui-gate.mjs']).mode).toBe('full');
    expect(planHostedUi(['scripts/ci-ui-test-list.mjs']).mode).toBe('full');
    expect(planHostedUi(['scripts/ci-ui-test-timings-202609061200.json']).mode).toBe('full');
    expect(planHostedUi(['scripts/ci-ui-test-timings-202609152256.json']).mode).toBe('full');
    expect(planHostedUi(['.github/workflows/self-hosted-ci.yml']).mode).toBe('full');
    expect(planHostedUi(['.github/workflows/cloudflare-standby.yml']).mode).toBe('full');
    expect(planHostedUi(['wrangler.standby.jsonc']).mode).toBe('full');
    expect(planHostedUi(['scripts/hosting/verify-cloudflare-access.mjs']).mode).toBe('full');
    expect(planHostedUi(['.circleci/config.yml']).mode).toBe('full');
    expect(planHostedUi(['scripts/ci-circleci-prepare.sh']).mode).toBe('full');
    expect(planHostedUi(['.github/runner/Dockerfile']).mode).toBe('full');
  });

  it('preserves full Cloud Figure acceptance for every former path-filter owner', () => {
    expect(planHostedUi([
      'src/components/research/explainer/EnvironmentExplainers.tsx',
      'tests/e2e/research-explainer-layout.spec.ts',
    ]).mode).toBe('full');
    for (const file of [
      '.github/workflows/cloud-figure-visual-review.yml',
      'src/components/research/AdvisorTenEvidenceVisual.astro',
      'src/components/research/AdvisorTenConceptUI.astro',
      'src/components/research/OpenEvoSdLoraScaling.astro',
      'src/components/research/OpenEvoCheckpointCurve.astro',
      'scripts/audit-sitewide-research-figure-widths.mjs',
      'scripts/verify-cloud-figure-evidence.mjs',
      'scripts/verify-cloud-figure-evidence.test.mjs',
      'scripts/verify-cloud-figure-evidence-future.mjs',
      'scripts/wait-for-cloud-figure-artifact.mjs',
      'scripts/ci-ui-test-timings-20261029-figure.json',
      'scripts/ci-ui-test-timings-20261212-figure.json',
      'scripts/ci-ui-test-timings-20261029-public.json',
      'tests/e2e/figure-evidence.ts',
      'tests/e2e/sitewide-figure-width-scope.spec.ts',
      'tests/e2e/site-reader-contracts.spec.ts',
      'tests/e2e/sitewide-math-rendering.spec.ts',
      'tests/fixtures/research-paper-table-values.json',
      'package.json', 'package-lock.json',
    ]) expect(planHostedUi([file]).mode, file).toBe('full');
  });

  it('fails closed when a local source file cannot be mapped to one concrete route', () => {
    const plan = planHostedUi(['src/lib/some-local-helper.ts']);
    expect(plan.risk).toBe('local');
    expect(plan.mode).toBe('full');
  });

  it('fails closed instead of inventing a public route for an internal page module', () => {
    const plan = planHostedUi(['src/pages/_bodies/home-v2.astro']);
    expect(plan.risk).toBe('local');
    expect(plan.mode).toBe('full');
    expect(plan.routes).toEqual([]);
  });

  it('uses representative safety coverage for content-only changes', () => {
    const generic = planHostedUi(['src/data/models/example.json']);
    expect(generic.mode).toBe('focused');
    expect(generic.specs).toContain('tests/e2e/ui-safety.spec.ts');

    const research = planHostedUi(['src/data/openEvoWebShopProgram.ts']);
    expect(research.mode).toBe('focused');
    expect(research.specs).toContain('tests/e2e/open-evo-webshop-program-report.spec.ts');
    expect(research.specs).toContain('tests/e2e/results-mobile-overflow.spec.ts');
  });



  it('skips the browser layer for non-UI files after deterministic build validation', () => {
    const plan = planHostedUi(['docs/agents/current/deployment-policy.md']);
    expect(plan.mode).toBe('skip');
    expect(plan.risk).toBe('none');
  });
});
