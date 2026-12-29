# Repository Agent instructions

Shared operating policy: follow [the central AGENTS.md](https://github.com/mykcs/.agents/blob/main/AGENTS.md) and [Capability Routing](https://github.com/mykcs/.agents/blob/main/docs/dev/CAPABILITY_ROUTING.md) for authorization reuse, tool fallbacks and engineering completion. This repository retains its scoped scientific, resource, privacy and release requirements.

## Historical Codex dialogue archive

When prior product, deployment, or research-workbench decisions are relevant,
consult the private [basemodel dialogue archive](https://github.com/mykcs/Codex-Dialogue/tree/main/projects/basemodel).
It is historical evidence only and never overrides current task instructions,
executable repository truth, or live provider state.

This repository is frequently maintained by coding Agents through GitHub. This root `AGENTS.md` is the **unique repository-root Agent bootstrap authority** and the first repository file an Agent reads. Detailed topic policy belongs under `docs/agents/current/`; `docs/agents/README.md` is navigation-only and must not become a second mutable copy of Agent rules.

**Visual-reference quick route — “用实验回答 L 学长十问”:** Before editing a research article to match this reference page, load [`sitewide-typography-standard.md`](docs/agents/current/sitewide-typography-standard.md), inspect the reference [`parameter-memory-results/index.astro`](src/pages/research/seed-openevo/study/parameter-memory-results/index.astro), then reuse the actual CSS owners [`research-article.css`](src/styles/research-article.css) and [`advisor-ten-approved-reader.css`](src/styles/advisor-ten-approved-reader.css). This is a navigation pointer, not another typography policy. Verify the rendered candidate at 440px mobile / 1440px desktop in both themes. Do not replace the existing source of truth with an improvised second font/spacing system.

## Product wish authority

**人物隐私硬规则：**本仓库及网站涉及特定导师／前辈时只使用 `W 老师` 和 `L 学长`，不得写出具体姓名或未经审查的可识别身份。唯一规则 owner 为 [`docs/agents/current/person-reference-privacy-standard.md`](docs/agents/current/person-reference-privacy-standard.md)，`npm run audit:person-privacy` 在 CI 和构建前失败即停止；图片、链接与历史仍须人工审查。

Before any user-facing product, copy, navigation, information-architecture, page-role, or major interaction decision, read [`docs/wish/LATEST.md`](docs/wish/LATEST.md).

- For homepage, navigation, information architecture, major route-role, interaction, or product-direction changes, also read [`docs/wish/DESIGN.md`](docs/wish/DESIGN.md).
- Do **not** read [`docs/wish/ARCHIVE.md`](docs/wish/ARCHIVE.md) by default. Use it only to trace why an older product intent differed or when the owner explicitly asks about historical intent.
- Shared Wish lifecycle/update rules are owned by https://github.com/mykcs/.agents/blob/main/docs/agents/WISH_PROTOCOL.md; [`docs/wish/README.md`](docs/wish/README.md) is a local navigation entrypoint only.
- Current owner instructions, scientific/factual authority, research-integrity rules, security boundaries, tests, and live provider truth outrank the wish. The wish decides what the product should become; it never rewrites sealed results or evidence.

`docs/wish/` is the high-level product-intent owner. Existing current policies such as `product-and-research-integrity.md`, the SEED × OpenEvo research mission, reader contracts, and UI/engineering standards keep their narrower responsibilities. Do not copy the wish text into those files or back into this root bootstrap.

## Current development direction

For implementation, read [`docs/dev/LATEST.md`](docs/dev/LATEST.md). For CI, hosting, runner, or release changes, also read [`docs/dev/DESIGN.md`](docs/dev/DESIGN.md), then the existing current owners routed by [`docs/dev/README.md`](docs/dev/README.md), executable configuration, and live provider state. Consult [`docs/dev/ARCHIVE.md`](docs/dev/ARCHIVE.md) only for a replaced direction. The shared lifecycle is owned by https://github.com/mykcs/.agents/blob/main/docs/agents/DEV_PROTOCOL.md; Dev explains choices without replacing `docs/agents/current/` or the required checks.

## Quality standards acceptance index

For project quality targets and evidence routing, use [OpenEVO Standards](docs/standards/README.md) and [its acceptance map](docs/standards/ACCEPTANCE_MAP.md). **Navigation only:** current rules remain under `docs/agents/current/`, Wish owns intent, Dev owns implementation direction, and code/tests plus live provider/experiment state remain the truth. Read this index when planning or reviewing quality; do not load it for every unrelated task or duplicate active Design/Starlight PR work.

## Central website learning

For substantive website writing, material design or engineering work, use the matching standards and on-demand feedback links in [the shared learning routes](docs/agents/README.md#shared-website-learning-and-feedback). Keep prior feedback as evidence, never above current Wish, Reader Contracts, scientific authority, code, tests or provider truth.

## Fast start

After this root bootstrap, use progressive disclosure instead of loading every policy:

1. [`docs/agents/README.md`](docs/agents/README.md) — task router.
2. [`docs/agents/LATEST.md`](docs/agents/LATEST.md) — current handoff/state.
3. [`docs/agents/current/project-agent-operating-principles.md`](docs/agents/current/project-agent-operating-principles.md) — autonomy, tool and write-hygiene rules.
4. [`docs/agents/current/scenario-trigger-registry.md`](docs/agents/current/scenario-trigger-registry.md) — load only the matched scenario bundle.
5. For CI/hosting/release work, read [`docs/agents/current/hosting-architecture.md`](docs/agents/current/hosting-architecture.md) and [`docs/agents/current/deployment-policy.md`](docs/agents/current/deployment-policy.md).
6. Finish with the relevant source/config/tests and live provider or experiment truth.

### Pre-mutation guards

- If a compound command depends on Bash semantics, use `/bin/bash` explicitly before the first compound call.
- Before branch/PR work, read `current/branch-and-pr-conventions.md`, inspect overlapping PRs, and preserve unrelated work.
- Repeated corrections must resolve the real semantic owner/invariant before another compensating patch.
- Shared-server/GPU/storage actions remain governed by the current server/experiment authority; branch names never grant execution or cleanup permission.
- Current/latest scientific or provider claims require fresh evidence from their owning repository/provider.
- Private → public changes require `current/public-release-security-gate.md`; secrets and private infrastructure stay fail-closed.

## Knowledge precedence

Current owner instruction > live provider state for provider claims > executable repository/scientific authority > current project policy > `docs/agents/LATEST.md` > history. If prose disagrees with executable/live truth, repair the stale projection instead of adding another policy layer.

## Current product mission and deployment

OpenEVO is a research decision system connecting Base Model → SEED/OpenEvo ‒ ALFWorld/WebShop → trajectories, scores, failures and defensible improvements. Preserve Learn / Run / Compare as distinct modes and keep each benchmark's metric semantics separate.

```text
ordinary PR
  -> required Public PR CI (`public-ci-gate`): deterministic + risk-based real browsers
  -> required `cloudflare-artifact-gate`: exact-head Worker build, route/security checks and no-deploy dry-run

final current-base candidate
  -> both required GitHub Actions checks green on the same head with strict base freshness

main
  -> on-demand protected Vercel Production release (default): https://openevo-website.vercel.app/
  -> on-demand protected Cloudflare standby: https://basemodel-access-standby.gemini202405.workers.dev/
```

**Vercel is the default release provider; Cloudflare remains an Access-protected, manually published fallback.** Neither ordinary PRs nor `main` merges trigger Vercel Git deployments; the single main-only release selector defaults to `vercel + plan`, and only explicit `deploy` spends the chosen provider's quota. Actual release requires exact-main identity, anonymous authentication denial and logged-in browser acceptance; `READY` or a green PR alone is not enough. Preserve both providers' existing protection and the independent Cloudflare standby. The live ruleset, not this file alone, determines cutover authority; [quota-aware switch and fail-closed migration](docs/dev/CI/QUOTA_AWARE_PROVIDER_SWITCH.md) owns the exact instructions. CircleCI and Mac/OrbStack are explicit manual CI fallbacks only.

### GitHub-first BaseModel execution (owner directive, 2026-10-20)

**Default: GitHub plugin + GitHub Actions hosted runners + explicit protected Vercel release; Cloudflare plugin only for on-demand standby. Do not use Remote Desktop Commander (RDC) or the owner's MacBook as the routine execution path for BaseModel.** The presence of an authorized device is not itself a reason to route work to it.

- Read owners, current PRs and file history; create task branches, review changes, update source and open PRs through GitHub. Respect concurrent branches and compare exact SHAs before integration.
- Execute TypeScript, lint, build, unit tests, Chromium and (when required and supported) WebKit using GitHub Actions/cloud runners. Current required Public PR CI covers Chromium and WebKit for full/global work; **do not claim WebKit passed unless an actual WebKit job ran**.
- Use cloud Playwright outputs and retained GitHub Actions artifacts for screenshots, trace/video on failure, typography and figure geometry evidence. Where the existing workflow does not yet upload an artifact, explicitly state that limitation and improve the owning cloud workflow rather than silently falling back to the Mac.
- Require both exact-head GitHub checks (`public-ci-gate` and `cloudflare-artifact-gate`) before merge. For release, inspect the actual protected selected-provider page (not an authentication interstitial) at its exact deployed `main` SHA; Vercel is the default and Cloudflare Access is the protected standby. GitHub status is not a substitute for rendered-page review.
- RDC remains an exceptional fallback for MacBook-exclusive files, authorized Mac-controlled compute/server access, or a demonstrated plugin/cloud capability gap. Reuse explicit task-specific **or standing** user approval covering the same operation; never ask again solely because the Agent, session, or tool changed. If approval is absent or an actual action/object `DENY`/`HOLD` applies, stop the affected action rather than routing around it. Use the Mac's authenticated `gh`/provider CLI as a control plane only when cloud invocation is unavailable; keep CI/build/browser workloads on hosted runners and return to cloud-first afterward.

This allocation applies to BaseModel website changes, including research figures and UI acceptance. It does **not** alter the project-level release/security gates, and is not permission to skip browser or scientific-evidence validation.


Agent-control/docs-only changes are not website-production inputs. A provider `IGNORED`/`CANCELED` record is not publication evidence.

## Repository map

```text
src/                     production application/content/domain logic
public/                  production static assets
scripts/                 build/validation/audit helpers
tests/e2e/                browser regression tests
docs/wish/                current product intent
docs/dev/                 current development direction
docs/agents/README.md    task router
docs/agents/LATEST.md    current handoff
docs/agents/current/     current policies/runbooks
docs/agents/history/      historical evidence
vercel.json              provider contract
package.json             executable validation/build entrypoints
```

Generated output, archived fixtures and Agent scratch state are not production source.

## Validation and delivery

For ordinary deployable changes:

```bash
npm run verify:deploy
npm run build
```

For material UI/theme/layout/responsive/navigation changes, follow the UI acceptance policy and run the strongest relevant browser gate (`npm run test:ui`, or `npm run test:ui:all` for shared/global work).

Normal flow: read current owners → inspect overlapping work/executable truth → make one coherent change → validate → push one coherent PR update → require both current-base GitHub checks on the exact head → merge once → explicitly publish protected `main` to the selected provider → verify deployment SHA, access protection and real pages. Do not request the old Vercel Preview gate for an ordinary Vercel or Cloudflare release; it is not required for merge. A clean merge, green status, or provider READY alone does not prove combined-product acceptance.

## Provider quota and release boundary

Ordinary PRs and `main` merges spend no Vercel deployment quota, and Cloudflare artifact checks are dry-run only. Reuse the same PR for corrections; publish the selected provider only on explicit release need, after reading its live quota and deployed SHA. The persistent Vercel final-gate ref is optional fallback tooling, not a prerequisite for Cloudflare merges or releases. Do not create noop/provider-wakeup commits or use provider-triggering refs as scratch space.

## Product / research invariants

- Unknown remains unknown; claims never exceed evidence.
- Strict reproduction, method reproduction and modern rerun are distinct.
- Open weights are not automatically open source or unrestricted licensing.
- Heuristic estimates, catalog tiers and measured hardware results are different evidence levels.
- Current/latest/full-family claims require current first-party verification.
- “Done” means wired into the real user path and protected by the required checks.
- Visuals must externalize useful structure/evidence/action, not exist as decoration.
- UI completion includes dark/light, responsive, overlap/clipping and changed-route browser acceptance.

## Stable technical constraints

Preserve Vercel Preview `noindex`, Production canonical/hreflang identity, repository Node/tooling targets, and the fail-closed Public Release Security Gate. Framework-major migrations and retired hosting/CI infrastructure require an explicit architecture decision.

## Startup-visible contract routes

- Every user-facing page treats `human-thinking-web-expression-contract.md` as **mandatory for every user-facing page**; also route material UI work through `ui-design-principles.md` and `sitewide-visual-knowledge-architecture.md`.
- Any typography, scientific figure/table, caption, or CSS type-scale change must use `docs/agents/current/sitewide-typography-standard.md`, the single shared token owner and generated-route typography audit; a passing build does not replace screenshot and browser acceptance.
- Research publication/analysis work must keep `research-site-presentation-contract.md`, `site-reader-attention-contract.md`, and `research-result-reading-contract.md` directly discoverable from this root.
- For non-trivial work, scan scenario-trigger-registry; repeat-correction work uses `REPEAT-CORRECTION` and `project-agent-operating-principles.md#correction-to-action-witness`.
- **Provider writes are noun-bound at dispatch:** `open PR -> create_pull_request`; file/ref/branch mutation is not an acceptable substitute.
- **Before the first compound shell call**, select `/bin/bash` when Bash syntax is required; The requested shell is not execution proof, so verify the interpreter that actually launched.
- Multi-PR releases follow the `parallel/stacked integration policy`; ordinary completion reports are **Vercel-default**, distinguish source, exact-head acceptance, merge and real protected Production browser evidence, and identify Cloudflare's possibly older standby SHA separately.
- LYG2171 public ownership has moved to fuhuo: public users go to https://fuhuo-20260419.vercel.app/docs/machines and https://fuhuo-20260419.vercel.app/docs/server-governance. BaseModel exposes only a generic public topology and must not receive new live LYG2171 facts.

## Collaboration and documentation

Use connected repository/provider evidence end to end; do not make the owner relay information the Agent can retrieve. Human intervention is for genuine authorization/2FA/CAPTCHA/billing boundaries, irreversible/high-risk actions, or subjective product decisions.

Update `docs/agents/LATEST.md` when current state changes, and update the single owning file under `docs/agents/current/` when architecture/validation/deployment/evidence semantics change. Keep detailed policy out of this root bootstrap.

For material page/feature changes, resolve the relevant [Feature Design](docs/design/features/README.md) (intent and realization), preserve source-backed essential outcomes, then actively compare and verify a better feasible design using the latest owner intent, technology and evidence. Do not freeze the old implementation or infer approval from a passing test.
