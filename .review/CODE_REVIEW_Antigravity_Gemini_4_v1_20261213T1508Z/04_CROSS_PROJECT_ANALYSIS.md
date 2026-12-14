# Cross-Project Analysis (Within-Repository Cross-Cutting Review)

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Recommendations ->](05_RECOMMENDATIONS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)

Because `mobile-forex-automation` is a single-project repository, this section applies the template's single-repository customisation rule: evaluating cross-cutting alignment across the SUT (`src/`), unit and E2E suites (`tests/`), helper scripts (`scripts/`), CI workflow (`.github/workflows/ci.yml`), and documentation (`docs/`, `README.md`, `CHANGELOG.md`).

## 1. Tool-Agnostic Tests

- **Pure domain logic is runner-agnostic:** All core calculation, feed, validation, session, and layout modules in `src/core/`, `src/app/`, and `src/ui/layout.ts` have zero runtime or test-runner dependencies, so the 98 Vitest tests could move to Node's built-in test runner or Jest with minimal import changes.
- **Browser tests are intentionally coupled to Playwright:** Device descriptors (`devices['Pixel 7']`, `devices['iPhone 14']`), touch interactions (`tap()`), and `expect.poll()` live directly inside `tests/e2e/**` and `tests/screenplay/**`. This is proportionate for a Playwright mobile-emulation showcase ([docs/adr/ADR-0001-approach.md](../../docs/adr/ADR-0001-approach.md)).
- **Screenplay core is tool-agnostic; its tasks are not:** [tests/screenplay/core.ts](../../tests/screenplay/core.ts) has zero Playwright imports, while [tests/screenplay/tasks.ts](../../tests/screenplay/tasks.ts) imports `expect` directly from `@playwright/test` (line 5) instead of isolating assertions behind an Interaction or Question seam.
- **Workflow contract tests parse raw YAML/TS text:** [tests/unit/workflow-gate.spec.ts](../../tests/unit/workflow-gate.spec.ts) (lines 11-57) is tightly coupled to exact indentation and literal source syntax rather than a YAML parser or Vite's config loader (R-5).

## 2. Code-Agnostic Tests

- **No executable Gherkin / Cucumber layer:** Unlike other portfolio showcases (`calculator-screenplay-bdd`, `loan-origination-parity`), this project uses TypeScript Vitest and Playwright specs directly rather than `.feature` files. Business intent is expressed via descriptive Playwright test names and Screenplay Task/Question classes.
- **UI contracts rely on explicit `data-testid` and `data-*` attributes:** Stable hooks (`data-testid`, `data-seq`, `data-direction`, `data-pair`, `data-trade-id`, `data-layout`, `data-reason`) decouple E2E tests from CSS class names (except tick flash classes `tick-up`/`tick-down` in [tests/e2e/watchlist.spec.ts](../../tests/e2e/watchlist.spec.ts) (lines 87-93)).
- **E2E tests import production core modules directly as oracles:** [tests/e2e/watchlist.spec.ts](../../tests/e2e/watchlist.spec.ts) (lines 2-4), [order.spec.ts](../../tests/e2e/order.spec.ts) (lines 2-4), [close.spec.ts](../../tests/e2e/close.spec.ts) (line 2), [jpy-sell.spec.ts](../../tests/e2e/jpy-sell.spec.ts) (line 2), and [journeys.mobile.spec.ts](../../tests/e2e/mobile/journeys.mobile.spec.ts) (line 2) import `createFeed`, `grossPnlGbpPence`, and `commissionPence` from `src/core/`. Both [README.md](../../README.md) (lines 96-97) and [docs/design-document.md](../../docs/design-document.md) (lines 276-278) honestly disclose that E2E verifies app-vs-core consistency while independent correctness is pinned by the PRS worked oracle in `tests/unit/pnl.spec.ts`.
- **Test-support helper duplicates production money formatting:** [tests/support/prices.ts](../../tests/support/prices.ts) (lines 32-39) re-implements `gbp()` with floating-point division `(abs / 100).toLocaleString(...)` rather than calling integer-only [src/core/format.ts](../../src/core/format.ts) `formatGbpPence`.

## 3. Single Source of Truth

- **Strong domain single sources:** `MVP_PAIRS` and `MAX_VOLUME_LOTS2` ([src/core/types.ts](../../src/core/types.ts) (lines 11-17, 42)) govern UI rendering, input bounds, lot parsing, domain validation, and tests; `appVersion` ([src/meta.ts](../../src/meta.ts) (line 3)) imports directly from `package.json`; and `tests/support/prices.ts` consolidates pair-aware price parsing (`TRIAGE-02`).
- **Layout breakpoints are mirrored across CSS and TS:** [src/ui/layout.ts](../../src/ui/layout.ts) (lines 7-13: `< 600` mobile, `> 1024` desktop) and [src/style.css](../../src/style.css) (line 98: `@media (min-width: 1025px)`) agree on the desktop split, with `responsive.spec.ts` checking bounding boxes against `data-layout`.
- **Duplicated E2E login helpers break DRY:** Seven separate E2E spec files each define their own `login(page)` helper with slightly varying seed constants and email defaults (R-5), rather than sharing Screenplay `Login` or a single helper module.
- **Fragmented status and history records:** Current project state is split across [docs/backlog.md](../../docs/backlog.md) (v19), [docs/implementation-plans/_index.md](../../docs/implementation-plans/_index.md) (v7), [README.md](../../README.md), [CHANGELOG.md](../../CHANGELOG.md), and [docs/design-document.md](../../docs/design-document.md), causing the drift documented in R-7.

## 4. API Contract Compliance

N/A - This repository is a static client-side web SUT with no HTTP, REST, GraphQL, or WebSocket backend API; its internal persistence contract (`mfx.profile.v1` in `localStorage`) is documented in [docs/adr/ADR-0002-profile-only-persistence.md](../../docs/adr/ADR-0002-profile-only-persistence.md) and reviewed under R-8.

## 5. Screenplay Parity

- **Well-crafted minimal Screenplay foundation:** [tests/screenplay/core.ts](../../tests/screenplay/core.ts) mirrors the portfolio's `hand-baked-screenplay-pattern` idiom (`Actor.named(...).whoCan(...).attemptsTo(...)` and `asks(...)`) with structural `AbilityType<A>` lookup supporting private constructors.
- **Mobile-only scope leaves desktop specs and mobile negative test inconsistent:** Only two of three tests in [tests/e2e/mobile/journeys.mobile.spec.ts](../../tests/e2e/mobile/journeys.mobile.spec.ts) (lines 23-61) use `Actor`, and line 44 still falls back to raw `page.getByTestId('watch-row-GBP/USD')`. The malformed-login test (lines 63-69) and all desktop specs use plain Playwright calls.
- **Task composability and reporting gaps:** `ClosePosition` ([tests/screenplay/tasks.ts](../../tests/screenplay/tasks.ts) (line 94)) assumes only one position is open; `PlaceMarketOrder.sell` (lines 47-49) is untested/unused; and `toString()` on Tasks and Questions is never wired to Playwright `test.step()` (R-5).
- **Playwright lint parity gap:** [eslint.config.mjs](../../eslint.config.mjs) (lines 35-38) enables `eslint-plugin-playwright` on `tests/e2e/**/*.ts` only, omitting `tests/screenplay/**/*.ts` even though Screenplay tasks and questions execute Playwright `Page`/`Locator` calls and `expect` assertions (R-5).

## 6. Batch File Design

N/A - This repository ships no `.bat` or `.ps1` batch runners; build, lint, probe, unit, and browser gates are orchestrated cross-platform via [package.json](../../package.json) npm scripts and [scripts/probe-playwright-server-ownership.mjs](../../scripts/probe-playwright-server-ownership.mjs) (reviewed under R-6).

## 7. Documentation Alignment

- **Canonical status vs empirical reality:** [docs/backlog.md](../../docs/backlog.md) (v19, lines 237-242) reports 0 open items and all Phase 7 items (`GEMINI-01..05`) complete, which directly conflicts with live regressions R-1 (invisible `.close-btn` text) and R-2 (Trade History mobile overflow and Open Positions column clipping) as well as R-4 (6.25 Hz `aria-live` flood).
- **Changelog and design-document lag:** [CHANGELOG.md](../../CHANGELOG.md) (lines 8-60) stops at `CODEX-10` (2026-07-27, citing 97 unit tests) and omits PRs #39-#44; [docs/design-document.md](../../docs/design-document.md) (lines 3-10, 314-324) states `Version: v0.8` without a `v0.8` row in Document History and omits Phase 7.
- **Plan index vs backlog gap:** `LIFECYCLE-P7-B3` (PRs #43/#44, merged 2026-12-12) is recorded in [docs/implementation-plans/_index.md](../../docs/implementation-plans/_index.md) (line 18) and [README.md](../../README.md) (line 77), but absent from [docs/backlog.md](../../docs/backlog.md).
- **Stale handover pointer:** [README.md](../../README.md) (line 30) links `v1` handover (`20260714T0629Z`) rather than the latest parent-repo handover `v3` (`20260727T1615Z`), which itself predates Phase 7, `MF-MAINT-01`, and `LIFECYCLE-P7-B3` (R-7).
- **Strong ADR and implementation-log discipline:** [ADR-0001](../../docs/adr/ADR-0001-approach.md), [ADR-0002](../../docs/adr/ADR-0002-profile-only-persistence.md), and the December 2026 maintenance plans/logs ([2026-12-10](../../docs/implementation-logs/2026-12-10_mobile-forex-dependency-repair.md), [2026-12-11](../../docs/implementation-logs/2026-12-11_mobile-forex-dependency-delivery.md)) provide unusually thorough, auditable delivery trails.

## 8. Logging Alignment

- **Zero noisy console logging in SUT:** Production source under `src/` contains zero `console.log`/`console.warn` statements, keeping the browser console clean on the live demo and during E2E runs.
- **Consistent CLI reporting across gates:** Vitest (`vitest run`), Playwright (`list` locally, `list` + `html` in CI with `trace: 'retain-on-failure'`), and [scripts/probe-playwright-server-ownership.mjs](../../scripts/probe-playwright-server-ownership.mjs) (line 70, single concise success line) emit terse, signal-rich output.
- **Silent error suppression in UI close handler:** [src/main.ts](../../src/main.ts) (line 230) drops `!outcome.ok` silently in `closePosition` without writing to `order-errors` or logging a diagnostic message (R-8).
- **Missing Screenplay step trace output:** Because [tests/screenplay/core.ts](../../tests/screenplay/core.ts) does not invoke Playwright `test.step(...)` with each Task's `toString()`, CI failure HTML reports show low-level locator calls rather than business-level Screenplay steps (R-5).

## 9. Test Coverage Metrics

- **Verified live gate counts (2026-12-13):** 98 Vitest unit tests across 12 spec files + 31 Playwright E2E executions across 10 spec files (`19` desktop Chromium, `6` Pixel 7 Chromium, `6` iPhone 14 WebKit), matching [README.md](../../README.md) (lines 32, 90).
- **Strong domain-core unit density:** 66 of the 98 unit tests (67%) directly test the pure P&L, boundary, validation, and seeded-feed core (`pnl.spec.ts` 17, `boundaries.spec.ts` 27, `validate.spec.ts` 10, `feed.spec.ts` 12), delivering fast sub-second feedback on financial maths.
- **Measured blind spots in UI and non-functional coverage:** Zero unit tests cover `src/ui/history.ts`, `src/ui/positions.ts`, or `src/ui/watchlist.ts`; zero E2E assertions verify `account-equity`, `.close-btn` contrast, closed-trade mobile overflow, or WCAG accessibility via axe-core (R-1, R-2, R-4, R-5).
- **No automated coverage threshold configured:** [vitest.config.ts](../../vitest.config.ts) does not enable `@vitest/coverage-v8` reporting, which is proportionate for a small showcase but left the Phase 7 additions in `src/ui/history.ts` and `src/main.ts` silently uncovered.

---

[<- Previous: Project Review](03_PROJECT_REVIEWS/PROJECT_001_mobile-forex-automation.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Recommendations ->](05_RECOMMENDATIONS.md)
