import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  isBuildRelevantPath,
  mustRunAcceptanceBuild,
  shouldBuildForFiles,
} from '../../scripts/vercel-ignore-build.mjs';

const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const vercel = JSON.parse(read('vercel.json')) as {
  ignoreCommand?: string;
  git?: { deploymentEnabled?: Record<string, boolean> };
  github?: { autoJobCancelation?: boolean };
};
const root = read('AGENTS.md');
const latest = read('docs/agents/LATEST.md');
const deploymentPolicy = read('docs/agents/current/deployment-policy.md');
const vercelWorkflow = read('docs/agents/current/vercel-preview-migration-plan.md');
const ignoreBuildScript = read('scripts/vercel-ignore-build.mjs');

describe('Vercel build-budget contract', () => {
  it('keeps automatic cancellation and the repository-owned ignored-build step enabled', () => {
    expect(vercel.github?.autoJobCancelation).toBe(true);
    expect(vercel.ignoreCommand).toBe('node scripts/vercel-ignore-build.mjs');
  });

  it('fails open to real acceptance for every triggered gate Preview', () => {
    expect(mustRunAcceptanceBuild({ VERCEL_ENV: 'preview' })).toBe(true);
    expect(mustRunAcceptanceBuild({ VERCEL_ENV: 'preview', VERCEL_GIT_PULL_REQUEST_ID: '563' })).toBe(true);
    expect(mustRunAcceptanceBuild({ VERCEL_ENV: 'production' })).toBe(false);
  });

  it('blocks automatic Git deployments on main and spends Preview compute only on explicit fallback gate refs', () => {
    const enabled = vercel.git?.deploymentEnabled ?? {};
    expect(enabled['*']).toBe(false);
    expect(enabled['**/*']).toBe(false);
    expect(enabled.main).toBe(false);
    expect(enabled['ci/vercel-gate-final']).toBe(true);
    expect(enabled['ci/vercel-gate-base']).toBeUndefined();
    expect(enabled['ci/vercel-gate-*']).toBeUndefined();
    expect(enabled['research/**']).toBeUndefined();
    expect(enabled['agent/semantic-release-*']).toBeUndefined();
  });

  it('builds for deploy-relevant source and configuration', () => {
    for (const filePath of [
      'src/pages/index.astro',
      'public/favicon.svg',
      'scripts/audit.ts',
      'package.json',
      'package-lock.json',
      'astro.config.mjs',
      'playwright.config.ts',
      'vitest.config.ts',
      'tsconfig.json',
      '.node-version',
      'vercel.json',
      'wrangler.jsonc',
    ]) {
      expect(isBuildRelevantPath(filePath), filePath).toBe(true);
    }
  });

  it('skips repository governance and prose-only changes', () => {
    for (const filePath of [
      'AGENTS.md',
      'README.md',
      'docs/agents/LATEST.md',
      'docs/agents/current/deployment-policy.md',
      '.github/pull_request_template.md',
    ]) {
      expect(isBuildRelevantPath(filePath), filePath).toBe(false);
    }
    expect(shouldBuildForFiles(['README.md', 'docs/agents/current/example.md'])).toBe(false);
    expect(shouldBuildForFiles(['AGENTS.md', 'docs/README.md', 'docs/agents/README.md', 'docs/agents/current/deployment-policy.md'])).toBe(false);
    expect(root).toContain('unique repository-root Agent bootstrap authority');
    expect(isBuildRelevantPath('src/lib/deploymentArchitecture.test.ts')).toBe(false);
    expect(isBuildRelevantPath('src/components/example.spec.tsx')).toBe(false);
    expect(isBuildRelevantPath('src/lib/example.test.mts')).toBe(false);
    expect(isBuildRelevantPath('tests/e2e/home.spec.ts')).toBe(false);
    expect(shouldBuildForFiles(['.github/runner/Dockerfile', 'src/lib/deploymentArchitecture.test.ts'])).toBe(false);
    expect(shouldBuildForFiles(['README.md', 'src/pages/index.astro'])).toBe(true);
  });


  it('keeps the Agent push/build budget discoverable and concrete in the current policy owner', () => {
    for (const token of [
      'Vercel build-budget discipline',
      'one coherent branch/PR',
      'ordinary pushes spend zero Vercel build compute',
      'one explicit final gate ref',
      'at most one corrective gate Preview',
      'one Production build per accepted release batch',
      'Missing post-merge Production object is actionable release topology',
      'Git-source Production build',
      'do **not** promote the accepted Preview',
      'githubCommitRef=main',
      'Sequential Contents API writes',
      'Git data API multi-file commit',
      'deployment triggers separately as `READY`, `ERROR`, `CANCELED`',
      'hosted target route / anchor / slide',
      'do not upload the last successful `dist/`',
    ]) {
      expect(deploymentPolicy).toContain(token);
    }
    expect(latest).toContain('current/deployment-policy.md');
    expect(vercelWorkflow).toContain('The main saving comes from reducing provider-triggering ref updates');
    expect(vercelWorkflow).toContain('VERCEL_GIT_PREVIOUS_SHA');
  });

  it('makes Vercel the default release with Cloudflare as a protected fallback while keeping CI independent', () => {
    expect(root).toContain('Vercel is the default release provider');
    expect(root).toContain('ordinary completion reports are **Vercel-default**');
    expect(latest).toContain('Automatic PR evidence is **Public PR CI**');
    expect(latest).toContain('Merge readiness therefore requires both `public-ci-gate` and `cloudflare-artifact-gate`');
    expect(deploymentPolicy).toContain('Vercel-default release selection');
    expect(deploymentPolicy).toContain('never claim it mirrors Vercel by default');
    expect(vercelWorkflow).toContain('Historical providers are not ordinary report dimensions');
  });

  it('keeps docs-only Production skipped while retaining historical optional Vercel diagnostic evidence', () => {
    expect(shouldBuildForFiles(['README.md', 'docs/agents/current/example.md', 'AGENTS.md'])).toBe(false);
    expect(ignoreBuildScript).toContain('mustRunAcceptanceBuild');
    expect(ignoreBuildScript).not.toContain('VERCEL_GIT_PULL_REQUEST_ID');
    expect(ignoreBuildScript).toContain('repository/browser acceptance is owned by the required public-ci-gate');
    expect(ignoreBuildScript).toContain('VERCEL_ENV');
    expect(deploymentPolicy).toContain('docs/governance-only final candidate');
    expect(deploymentPolicy).toContain('must not publish a Production build');
    expect(deploymentPolicy).toContain('ci/vercel-gate-base');
    expect(deploymentPolicy).toContain('request-vercel-final-gate.mjs');
  });

  it('runs through a symlinked CLI path instead of silently treating it as an import', () => {
    const fixture = mkdtempSync(join(tmpdir(), 'openevo-vercel-ignore-'));
    const repo = join(fixture, 'repo');
    const cleanEnv = Object.fromEntries(
      Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_') && !key.startsWith('VERCEL_')),
    );
    cleanEnv.GIT_CONFIG_NOSYSTEM = '1';
    cleanEnv.GIT_CONFIG_GLOBAL = join(fixture, 'empty.gitconfig');
    const git = (...args: string[]) =>
      execFileSync('git', ['-C', repo, ...args], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        env: cleanEnv,
      }).trim();
    try {
      mkdirSync(repo);
      writeFileSync(cleanEnv.GIT_CONFIG_GLOBAL, '');
      git('init', '-q', '-b', 'main');
      git('config', 'user.name', 'Fixture');
      git('config', 'user.email', 'fixture@example.invalid');
      writeFileSync(join(repo, 'AGENTS.md'), 'base');
      git('add', '.');
      git('commit', '-qm', 'base');
      mkdirSync(join(repo, 'src'));
      writeFileSync(join(repo, 'src/index.astro'), 'page');
      git('add', '.');
      git('commit', '-qm', 'site change');
      const link = join(fixture, 'vercel-ignore-build-link.mjs');
      symlinkSync(
        fileURLToPath(new URL('../../scripts/vercel-ignore-build.mjs', import.meta.url)),
        link,
      );
      const result = spawnSync(process.execPath, [link], {
        cwd: repo,
        encoding: 'utf8',
        env: { ...cleanEnv, VERCEL_ENV: 'production' },
      });
      expect(result.status, result.stdout + result.stderr).toBe(1);
      expect(result.stdout).toContain('Build required for:');
    } finally {
      rmSync(fixture, { recursive: true, force: true });
    }
  });
});
