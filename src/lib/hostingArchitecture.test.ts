import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const wrangler = JSON.parse(read('wrangler.jsonc')) as Record<string, unknown>;
const vercel = JSON.parse(read('vercel.json')) as {
  buildCommand?: string;
  ignoreCommand?: string;
  git?: { deploymentEnabled?: Record<string, boolean> };
};
const packageJson = JSON.parse(read('package.json')) as {
  scripts: Record<string, string>;
};
const shadowBuild = read('scripts/build-workers-shadow.mjs');
const vercelIgnoreBuild = read('scripts/vercel-ignore-build.mjs');
const ciUiGate = read('scripts/ci-ui-gate.mjs');
const labPlaywrightConfig = read('tests/e2e/lab-playwright.config.ts');
const publicPrWorkflow = read('.github/workflows/public-pr-ci.yml');
const reviewPreviewWorkflow = read('.github/workflows/review-preview.yml');
const macFallbackWorkflow = read('.github/workflows/self-hosted-ci.yml');
const circleCiConfig = read('.circleci/config.yml');
const staticHeaders = read('public/_headers');
const architecture = read('docs/agents/current/hosting-architecture.md');
const latest = read('docs/agents/LATEST.md');

const productionUrl = 'https://openevo-website.vercel.app';

describe('hosting architecture ownership', () => {
  it('keeps Vercel manual-only on main while using Cloudflare exact-head acceptance and CircleCI manual-only', () => {
    expect(vercel.buildCommand).toBe('npm run build');
    expect(vercel.git?.deploymentEnabled?.main).toBe(false);
    expect(vercel.ignoreCommand).toBe('node scripts/vercel-ignore-build.mjs');
    expect(vercelIgnoreBuild).toContain("'wrangler.jsonc'");
    expect(circleCiConfig).not.toContain('pr_cloud_ci:');
    expect(circleCiConfig).not.toContain('main_cloud_ci:');
    expect(circleCiConfig).toContain('manual_cloud_ci:');
    expect(circleCiConfig).toContain('pipeline.event.name == "api"');
    expect(circleCiConfig).toContain('CI_BROWSER_SHARD_TOTAL: "2"');
    expect(circleCiConfig).toContain('PLAYWRIGHT_WORKERS: "1"');
    expect(macFallbackWorkflow).toContain('workflow_dispatch:');
    expect(macFallbackWorkflow).not.toContain('pull_request:');
    expect(macFallbackWorkflow).not.toMatch(/\n\s*push:/);
    expect(macFallbackWorkflow).toContain('runs-on: [self-hosted, basemodel-ci]');
    expect(macFallbackWorkflow).toContain("CI_UI_FORCE_FULL: '1'");
    expect(macFallbackWorkflow).toContain('persist-credentials: false');
    expect(ciUiGate).toContain("'scripts/vercel-ui-plan.ts'");
    expect(ciUiGate).toContain("'scripts/ci-ui-test-list.mjs'");
    expect(ciUiGate).toContain("'timed', 'test:ui', 'chromium'");
    expect(ciUiGate).not.toContain("'--test-list'");
    expect(ciUiGate).toContain("PLAYWRIGHT_REUSE_BUILD: '1'");
    expect(ciUiGate).toContain('PWTEST_CACHE_DIR: transformCacheDir');
    expect(ciUiGate).toContain('basemodel-playwright-transform-');
    expect(ciUiGate).toContain('rmSync(transformCacheDir, { recursive: true, force: true })');
    expect(ciUiGate).toContain('tests/e2e/lab-playwright.config.ts');
    expect(labPlaywrightConfig).toContain('process.env.PLAYWRIGHT_PORT ?? 4327');
    expect(labPlaywrightConfig).toContain('url: baseURL');
    expect(architecture).toContain('Vercel-default with protected Cloudflare fallback');
    expect(architecture).toContain('Public PR CI owns required **repository/browser acceptance**');
    expect(architecture).toContain('`cloudflare-artifact-gate`');
    expect(publicPrWorkflow).toContain('pull_request:');
    expect(publicPrWorkflow).toContain('name: public-plan');
    expect(publicPrWorkflow).toContain("CI_UNIFIED_BROWSER: '1'");
    expect(publicPrWorkflow).toContain('include: ${{ fromJSON(needs.plan.outputs.matrix_json) }}');
    expect(publicPrWorkflow).toContain('FIGURE_SHARD_TOTAL: ${{ matrix.total }}');
    expect(publicPrWorkflow).toContain("PLAYWRIGHT_WORKERS: '1'");
    expect(reviewPreviewWorkflow).toContain('name: Fast Review Preview');
    expect(reviewPreviewWorkflow).toContain('name: review-preflight');
    expect(reviewPreviewWorkflow).toContain('BASEMODEL_REVIEW_VERCEL_TOKEN');
    expect(reviewPreviewWorkflow).toContain('needs: preflight');
    expect(reviewPreviewWorkflow).toContain("needs.preflight.result == 'success'");
    expect(reviewPreviewWorkflow).toContain('include-hidden-files: true');
    expect(reviewPreviewWorkflow).toContain('test -f review-artifact/.vercel/output/config.json');
    expect(reviewPreviewWorkflow).toContain('test -f review-artifact/.vercel/output/static/index.html');
    expect(reviewPreviewWorkflow).toContain('cat review-artifact/source-sha.txt');
    expect(reviewPreviewWorkflow).toContain('needs.build.outputs.head_sha');
    expect(reviewPreviewWorkflow).toContain('vercel@59.17.0 deploy --prebuilt');
    expect(architecture).toContain(productionUrl);
    expect(latest).toContain(productionUrl);
    expect(latest).toContain('current/hosting-architecture.md');
  });

  it('keeps Vercel the manual default with a protected Cloudflare standby and no anonymous monitor', () => {
    expect(architecture).toContain('Vercel Authentication-protected `https://openevo-website.vercel.app/` is the normal reader-facing Production release destination');
    expect(architecture).toContain('no anonymous Production monitor is active');
    expect(latest).not.toContain('production-smoke');
    expect(latest).toContain('Automatic PR evidence is **Public PR CI**');
    expect(latest).toContain('Merge readiness therefore requires both `public-ci-gate` and `cloudflare-artifact-gate`');
  });

  it('retains a static-only non-production Workers shadow option', () => {
    expect(wrangler.name).toBe('basemodel-workers-shadow');
    expect(wrangler.workers_dev).toBe(true);
    expect(wrangler.preview_urls).toBe(true);
    expect(wrangler).not.toHaveProperty('route');
    expect(wrangler).not.toHaveProperty('routes');
    const assets = wrangler.assets as Record<string, unknown>;
    expect(assets.directory).toBe('./dist');
    expect(assets.not_found_handling).toBe('404-page');
  });

  it('builds the dormant Workers shadow against the current Vercel canonical with noindex', () => {
    expect(packageJson.scripts['build:workers:shadow']).toBe('node scripts/build-workers-shadow.mjs');
    expect(shadowBuild).toContain(`const CURRENT_PRODUCTION_URL = '${productionUrl}'`);
    expect(shadowBuild).toContain("PUBLIC_SEARCH_INDEXING: 'disabled'");
    expect(shadowBuild).toContain("else run('npm', ['run', 'verify:deploy'])");
    expect(shadowBuild).toContain("WORKERS_PORTABILITY_ONLY");
    expect(packageJson.scripts['build:workers:pr-package']).toBe('node scripts/build-workers-shadow.mjs --portability-only && node scripts/hosting/cloudflare-static-contract.mjs');
    expect(packageJson.scripts['build:workers:standby']).toBe('npm run build:workers:shadow && node scripts/hosting/cloudflare-static-contract.mjs');
    expect(shadowBuild).toContain('robots noindex');
  });

  it('preserves security headers on the dormant Workers shadow', () => {
    expect(staticHeaders).toContain('https://basemodel-workers-shadow.mykcs01.workers.dev/*');
    expect(staticHeaders).toContain('X-Content-Type-Options: nosniff');
    expect(staticHeaders).toContain('Referrer-Policy: strict-origin-when-cross-origin');
  });
});
