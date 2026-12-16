# Changelog

All notable changes to Mobile Forex Automation are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project
uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Added automated WCAG 2.0/2.1/2.2 A & AA accessibility gating via `@axe-core/playwright` (`^4.14.1`,
  `devDependencies` only) plus computed luminance contrast and DOM ARIA assertions covering login,
  open-position, and closed-history states across desktop Chromium, Pixel 7 Chromium, and iPhone 14
  WebKit (MF-MAINT-02, Q-2(a), review R-1/R-4).
- Added weekly scheduled GitHub Actions workflow `.github/workflows/dependency-audit.yml` (Mondays
  `06:00 UTC`, `workflow_dispatch`, and PR path-filtered, `contents: read` only, uploading 7-day
  full and production lock-only audit JSON artefacts) and `docs/dependency-audit-policy.md`
  (MF-MAINT-02, XPS-01 Decision D6).
- Added mobile multi-position Screenplay journey exercising `PlaceMarketOrder.sell`, selective
  `ClosePosition`, Playwright `test.step` narratives, shared `tests/support/login.ts`, and `account-equity`
  E2E assertions (MF-MAINT-02, review R-5).
- Added unit suites for `src/ui/history.ts` (including `MAX_DISPLAYED_HISTORY_ROWS` truncation hint),
  `src/ui/positions.ts`, `src/ui/watchlist.ts`, `bindResizeLayout` rAF throttling, and fail-closed
  mutated-workflow negative controls in `tests/unit/workflow-gate.spec.ts` (MF-MAINT-02, review R-5).
- Added standalone contributor workflow guidance in `README.md#development-workflow` and
  `docs/templates/implementation-plan.template.md` (LIFECYCLE-P7-B3, PRs #43/#44).
- Added static asset base-path contract validation, contextual Close button `aria-label`,
  50-row trade-history display cap, rAF resize throttling, and touch-action styling
  (Phase 7 `GEMINI-01..05`, PR #40).
- Added a desktop USD/JPY SELL lifecycle journey covering three-decimal pair formatting, exact
  signed P&L and balance, and frozen history through the shared pair-aware helpers (CODEX-08,
  review R-6).
- Added the approved profile-only persistence notice to the trading shell and a deterministic E2E
  contract test proving reload keeps identity while resetting balance changes, positions, and
  history (CODEX-05, review R-3).
- Added a GitHub Pages build/deployment workflow and repository-subpath-safe Vite configuration.
- Added the verified public demo at <https://gbrooks1970.github.io/mobile-forex-automation/>.
- Added the project as the eighth `portfolio-prompts` orchestration target.
- Added the first versioned project handover and the public portfolio landing-page card.
- Added flat-config ESLint (type-checked rules + `eslint-plugin-playwright`), folded into `verify`
  and CI, and an `npm audit --audit-level=high` CI step (TRIAGE-03, TRIAGE-04).

### Changed

- Reconciled current test evidence at 140 unit tests (15 files) and 36 Playwright executions
  (20 desktop Chromium, 8 Pixel 7 Chromium, 8 iPhone 14 WebKit, including 9 axe-core WCAG scans),
  reconciled `docs/backlog.md`, `docs/design-document.md` (v0.9 with missing v0.8 history row and
  §5.3 ~155x `USD/JPY` caveat), and updated `README.md` handover link to `v3` (MF-MAINT-02, review R-7).
- Pinned all GitHub Actions in `ci.yml` and `dependency-audit.yml` to verified 40-character commit SHAs
  with `persist-credentials: false`, scoped CI `cancel-in-progress` to pull requests, added
  `pages-deploy` concurrency protection on `main`, pinned `VITE_BASE_PATH: '/'` in `playwright.config.ts`,
  and closed keep-alive sockets in `scripts/probe-playwright-server-ownership.mjs` (MF-MAINT-02, review R-6).
- Extended `eslint-plugin-playwright` to lint `tests/screenplay/**/*.ts`, stored `conversionRatePts` on
  `TradeHistoryRow` (`data-rate` on history rows) so `jpy-sell.spec.ts` uses genuine Playwright `.click()`,
  and patched transitive `semver` (`7.8.5 -> 7.8.6`, GHSA-rfgr-cjwv-66j6) keeping all npm audits at zero
  (MF-MAINT-02, review R-5/R-6).
- Refreshed `package-lock.json` within existing manifest ranges (`vite@7.3.8`, `vitest@4.1.12`,
  `eslint@10.16.0`, `typescript-eslint@8.75.0`, `minimatch@11.0.12`, `brace-expansion@5.1.4`,
  `cross-spawn@7.1.2`, `source-map-js@1.3.0`) to restore zero npm audit findings (MF-MAINT-01, PRs #41/#42).
- Reconciled historical CODEX-10 test evidence (97 unit tests before GEMINI-01 and 31 Playwright executions)
  and corrected the FR-3/FR-4 contract to state that opening does not change cash or model margin while
  realised net P&L changes cash only on close (CODEX-10, review R-8).
- Aligned the declared Node engine range with the locked Vite and ESLint toolchain, documenting
  Node 20 from 20.19 onwards locally while retaining Node 24 in CI (CODEX-09, review R-7).
- Made the deterministic watchlist replay assertion atomic by capturing sequence, price, and
  direction in one browser evaluation, removing a structurally possible tick-boundary tear
  (CODEX-07, review R-5).
- Capped demo orders at 100.00 lots through one safe-integer constant shared by the HTML input,
  parser, and domain validation, with explicit boundary feedback and coverage (CODEX-06, review R-4).
- Defined the demo's profile-only persistence contract: reload keeps the signed-in identity but
  resets trading balance changes, open positions, and history; ADR-0002 and the product-copy
  contract make clear that the app does not provide durable account history (CODEX-04, review R-3).
- Made the canonical Playwright gate own a fresh built-app preview server; pre-existing server reuse
  now requires the explicit interactive-only `PLAYWRIGHT_REUSE_SERVER=1` opt-in (CODEX-03,
  review R-2).
- Gated Pages artifact construction and deployment behind the exact commit's successful dependency
  audit, typecheck, lint, unit, and E2E jobs while retaining non-deploying PR build validation
  (CODEX-02, review R-1).
- Published the repository for portfolio review.
- Reconciled project status and traceability after completion of MF-12.
- Closed MF-13 after the first `main` deployment and public trading-journey smoke test passed.
- Closed MF-14 after registry onboarding, handover publication, and landing-card deployment were
  independently merged and verified.
- Consolidated three duplicated `toPts` test helpers into a single pair-aware
  `tests/support/prices.ts`, fixing a latent JPY-pair miscalculation (TRIAGE-02).
- `appVersion` is now imported from `package.json` instead of duplicated as a literal (TRIAGE-06).

### Fixed

- Fixed white-on-white `.close-btn` contrast regression (`rgb(255, 255, 255)` on `#fff`) by decoupling
  `.close-btn` from accent button styles, extracting shared touch properties, and setting explicit
  `color: var(--ink)` (~16.4:1 contrast) plus `:focus-visible` styling (MF-MAINT-02, review R-1).
- Fixed mobile Trade History horizontal overflow and Open Positions column clipping on sub-600 px
  viewports via stacked mobile cards (with anchored Close row and `.table-scroll` at `>= 600 px`),
  and hardened `breakpoints.mobile.spec.ts` to assert `clientWidth`, `viewportSize`, post-close state,
  `100.00`-lot width, and zero cell clipping (MF-MAINT-02, review R-2).
- Fixed pure core rounding and validation defects: integer tenths swap arithmetic (`divRound`,
  eliminating `-0` and asymmetric `Math.round`), scale-explicit `rateDecimals` on
  `quoteCentsToGbpPence`/`grossPnlGbpPence`/`netPnlGbpPence`, and positive safe-integer guards on
  entry/exit/SL/TP prices and finite safe-integer timestamps (MF-MAINT-02, review R-3).
- Fixed screen-reader regressions by removing the 6.25 Hz `aria-live="polite"` flood on watchlist
  price cells and replacing the empty Open Positions `<th>` with visually hidden `Actions` text
  (MF-MAINT-02, review R-4).
- Hardened `localStorage` session loading (`userId` regex, positive safe-integer `balancePence`,
  `try/catch` storage guards), shared HTML escaping across `positions.ts`/`history.ts`/`main.ts`,
  runtime order-form submitter validation, close-error feedback, and defensive `detachResize` cleanup
  (MF-MAINT-02, review R-8).
- Fixed unescaped, non-literal `innerHTML` interpolations (signed-in email, login errors) that could
  admit markup injection (TRIAGE-01, review R-1).
- Fixed `renderLogin` clearing the typed email on a validation error (TRIAGE-06).

## [0.1.0] — 2026-07-13

### Added

- Added a deterministic responsive-web forex demo SUT covering login, watchlist, market orders,
  position closure, P&L, history, and adaptive layouts.
- Added an integer-money P&L and validation core plus a per-pair seeded price feed.
- Added 90 Vitest unit tests and 28 Playwright executions across desktop Chromium, Pixel 7, and
  iPhone 14 projects.
- Added framework-free Screenplay Tasks, Questions, Actor, and browser Ability for the mobile
  business journey.
- Added a Node 24 CI gate running strict typecheck, unit tests, and E2E tests.

### Fixed

- Fixed the JPY quote-currency factor after the boundary suite exposed a tenfold P&L error.
- Fixed mobile Close-button movement caused by price-tick table reflow.
