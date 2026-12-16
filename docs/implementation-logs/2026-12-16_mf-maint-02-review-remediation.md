<!--
  AUDIENCE: Engineers and AI agents reviewing development session history.
  PURPOSE:  Record what was built, what was decided, what broke, and what was learned
            during a development session. Immutable once written — append only.
  LOCATION: docs/implementation-logs/2026-12-16_mf-maint-02-review-remediation.md
  TEMPLATE: docs/templates/implementation-log.template.md
-->

# MF-MAINT-02 Review Remediation, Mobile UI Repair, and CI Hardening — 2026-12-16

**Date:** 2026-12-16
**Backlog item:** MF-MAINT-02 (under portfolio umbrella plan `XPS-01 v1`, Tranche 1)
**Repository:** `GBrooks1970/mobile-forex-automation`
**Branch:** `maint/mf-maint-02-review-remediation` (from `origin/main` at `7303f8d`)
**Plan:** [MF-MAINT-02 v1](../implementation-plans/2026-12-14_mf-maint-02-review-remediation-and-hardening.md)

## Session Summary

Executed the owner-approved Tranche 1 maintenance plan `MF-MAINT-02 v1` to remediate all eight findings (`R-1` to `R-8`) from the merged Antigravity Gemini 4 v1 code review, eliminate all Section D contradictions against `docs/backlog.md`, add the weekly scheduled `dependency-audit.yml` workflow (`XPS-01` Decision D6), and promote `@axe-core/playwright` WCAG 2.0/2.1/2.2 A & AA verification into `npm run verify` (`Q-2(a)`). Also patched a newly disclosed moderate advisory in transitive `semver` (`7.8.5 -> 7.8.6`, `GHSA-rfgr-cjwv-66j6`) surfaced during `npm ci`, keeping all three npm audit commands at zero vulnerabilities. All local verification gates, subpath Pages builds, and mandatory failing negative controls passed cleanly prior to opening the consolidated review PR.

---

## Objectives

1. ✅ Record owner approval of `MF-MAINT-02 v1` (Q-1(a), Q-2(a), Q-3(a)), update `_index.md`, and open `MF-MAINT-02` + record delivered `LIFECYCLE-P7-B3` in `docs/backlog.md` (v20) before any code edit (`1b2c088`).
2. ✅ Sync locked dependencies via `npm ci`, add `@axe-core/playwright@^4.14.1` (`devDependencies` only), patch transitive `semver` (`7.8.5 -> 7.8.6`, `GHSA-rfgr-cjwv-66j6`), and confirm `0` vulnerabilities across all audit scans (`b86704d`).
3. ✅ Repair pure domain P&L rounding, scale-explicit `rateDecimals`, safe-integer validation guards, `TradeHistoryRow.conversionRatePts`, and hardened `localStorage` session persistence (`R-3`, `R-8`, `97fbea7`).
4. ✅ Repair live `.close-btn` white-on-white contrast (`R-1`), mobile Trade History overflow and Open Positions clipping via stacked cards (`R-2`), watchlist `aria-live` flood and empty `<th>` (`R-4`), shared `escapeHtml`, `bindResizeLayout`, history truncation hint, and close-error feedback (`R-5`, `R-8`, `a7e4fb7`, `4244b1f`).
5. ✅ Upgrade E2E, Screenplay (`test.step`, selective `ClosePosition`, `PlaceMarketOrder.sell` multi-position journey), shared `login()` helper, genuine `.click()` in `jpy-sell.spec.ts`, `account-equity` assertions, `@axe-core/playwright` WCAG scans across all three browser projects, and `eslint-plugin-playwright` coverage of `tests/screenplay/**` (`ce8764a`).
6. ✅ Pin all GitHub Actions to 40-character SHAs, protect `main` Pages deployments from `cancel-in-progress`, add `.github/workflows/dependency-audit.yml` + `docs/dependency-audit-policy.md`, pin `VITE_BASE_PATH: '/'` in `playwright.config.ts`, close keep-alive sockets in `probe-playwright-server-ownership.mjs`, and upgrade `tests/unit/workflow-gate.spec.ts` with fail-closed negative controls and dynamic `vite.config.ts` loading (`6bf104f`).
7. ✅ Reconcile `CHANGELOG.md`, `docs/design-document.md` (v0.9 + missing v0.8 row), `README.md`, and execute every mandatory failing negative control.
8. ⏸️ Post-merge acceptance on `main` (`verify -> pages -> deploy`), live GitHub Pages synthetic check, `MF-MAINT-02` closure, parent-repo handover `v4`, and separate post-merge stale branch pruning (`Q-3(a)`) — awaiting explicit owner merge authority.

---

## Test Results

Captured on Windows with Node `v24.18.0`, npm `11.16.0`, `PLAYWRIGHT_REUSE_SERVER` unset, and ambient `VITE_BASE_PATH=/mobile-forex-automation/` exported in the same shell after subpath build verification:

| Stack | Suite | Before | After | Status |
|---|---|---|---|---|
| TypeScript | `npm run typecheck` (`tsc --noEmit`) | 0 errors | 0 errors | ✅ PASS |
| ESLint | `npm run lint` (`--max-warnings 0`, now incl. `tests/screenplay/**`) | 0 warnings | 0 warnings | ✅ PASS |
| Node probe | `npm run test:server-ownership` | PASS | PASS | ✅ PASS |
| Vitest | `npm run test` (unit + contract negative controls) | 98/98 (12 files) | 140/140 (15 files, 7.94 s) | ✅ PASS |
| Playwright | `npm run test:e2e` (`chromium-desktop` + `mobile-pixel` + `mobile-iphone`, `retries: 0`) | 31/31 (19 / 6 / 6) | 36/36 (20 / 8 / 8, 1.2 m) | ✅ PASS |
| axe-core | WCAG 2.0/2.1/2.2 A & AA scans (login, open, closed x 3 projects) | 0 | 9/9 scans, 0 violations | ✅ PASS |
| npm audit | `--audit-level=high`, `--package-lock-only`, `--package-lock-only --omit=dev` | 0 / 1 mod (`semver`) / 0 | 0 / 0 / 0 | ✅ PASS |
| Vite build | `VITE_BASE_PATH=/mobile-forex-automation/ npm run build` | PASS | PASS (`675ms`, subpath assets verified) | ✅ PASS |

### Mandatory Failing Negative Controls Verified

- **`R-1` `.close-btn` contrast:** Restoring `color: #fff` on `.close-btn` in `src/style.css` caused `tests/e2e/a11y.spec.ts` to fail deterministically with `Expected contrast >= 4.5:1 (got 1.00:1 for rgb(255, 255, 255) on rgb(255, 255, 255))` (exit 1); reverted cleanly.
- **`R-2` Pixel 7 & iPhone 14 mobile overflow:** Appending an uncontained `500px` width on `.history` caused `tests/e2e/mobile/breakpoints.mobile.spec.ts` to fail on both `mobile-pixel` (`Expected <= 413, Received 526`) and `mobile-iphone` (`Expected <= 391, Received 526`) (exit 1); reverted cleanly.
- **`R-3` Pure core rounding & validation:** Verified via unit tests in `pnl.spec.ts`, `boundaries.spec.ts`, and `validate.spec.ts` (`swapQuoteCents('GBP/USD', 'BUY', 1, 1, false) === -1` without `-0`, `quoteCentsToGbpPence(100_000, 193_750, 3) === 516`, `validateOpen` with `stopLossPts: -100, takeProfitPts: NaN` returning `['sl-positive', 'tp-positive']`, and `validateClose` with `closedAtMs: NaN` returning `['timestamp-safe-integer']`).
- **`R-4` Accessibility guards:** Re-injecting `aria-live="polite"` on watchlist price cells and restoring an empty `<th scope="col"></th>` failed both Vitest (`watchlist.spec.ts`, `positions.spec.ts`, 2/4 failed, exit 1) and Playwright (`a11y.spec.ts` `.pair-price[aria-live]` expected 0 received 5, exit 1); reverted cleanly.
- **`R-5` / Theme 2 workflow-gate validator:** `tests/unit/workflow-gate.spec.ts` runs live mutated-YAML fixtures rejecting `pages` `if: always()`, `deploy` `failure()`, `cancel-in-progress: true` on `main`, tag-pinned `actions/checkout@v7`, `pages: write` inside `dependency-audit.yml`, and missing `timeout-minutes`.
- **`R-6` Preview server ownership probe:** `npm run test:server-ownership` binds an unrelated responder on port `4173` and passes only when canonical Playwright exits non-zero with `"already used"`, closing sockets cleanly via `Connection: close` and `closeAllConnections()`.
- **`R-8` Tampered `localStorage` & storage failure:** `tests/unit/session.spec.ts`, `positions.spec.ts`, and `history.spec.ts` verify `loadProfile` rejects tampered `userId` (`'"><img src=x>'`) and non-positive/unsafe `balancePence`, recovers cleanly when storage throws, and escapes interpolated HTML attributes.

---

## Changes Implemented

### 1. Approval record & dependency sync (`1b2c088`, `b86704d`)

**Files changed:**
- `docs/implementation-plans/2026-12-14_mf-maint-02-review-remediation-and-hardening.md`, `docs/implementation-plans/_index.md`, `docs/backlog.md` — recorded owner approval verbatim (`2026-12-16`), opened `MF-MAINT-02`, and recorded delivered `LIFECYCLE-P7-B3`.
- `package.json`, `package-lock.json` — added `@axe-core/playwright@^4.14.1` (`devDependencies` only) and updated transitive `semver` (`7.8.5 -> 7.8.6`) to resolve `GHSA-rfgr-cjwv-66j6`.

### 2. Pure domain core & hardened session storage (`97fbea7`)

**Files changed:**
- `src/core/pnl.ts` — guarded `divRound` against `-0`, introduced `defaultSwapRateTenths` integer tenths arithmetic in `swapQuoteCents`, and added explicit `rateDecimals = 5` scaling to `quoteCentsToGbpPence`, `grossPnlGbpPence`, and `netPnlGbpPence`.
- `src/core/validate.ts` — added `isPositiveSafeInt` guards for entry, exit, SL, and TP prices and finite safe-integer timestamp validation in `validateClose`.
- `src/core/types.ts`, `src/app/portfolio.ts` — recorded `conversionRatePts: number | null` on frozen `TradeHistoryRow` entries.
- `src/core/format.ts`, `src/core/feed.ts` — corrected signed GBP format comment and documented Q-1(a) `USD/JPY` caveat.
- `src/app/session.ts` — enforced `/^demo-[0-9a-f]{8}$/` `userId` format, positive safe-integer `balancePence`, and `try/catch` storage wrappers.
- `tests/unit/{pnl,boundaries,validate,session,portfolio-close}.spec.ts` — added 31 unit assertions covering the new invariants.

### 3. UI contrast, mobile responsive stacked cards, a11y, and escaping (`a7e4fb7`, `4244b1f`)

**Files changed:**
- `src/ui/escapeHtml.ts` — extracted shared HTML escaper used across `main.ts`, `positions.ts`, and `history.ts`.
- `src/style.css` — decoupled `.close-btn` from dark accent styles, extracted shared touch-action rules, set explicit `color: var(--ink)` + `:focus-visible`, added `.sr-only` and `.table-scroll`, scoped fixed table column widths to `@media (min-width: 600px)`, and added `@media (max-width: 599px)` stacked cards with an anchored `Action` row.
- `src/ui/positions.ts`, `src/ui/history.ts`, `src/ui/watchlist.ts`, `src/ui/layout.ts`, `src/main.ts`, `index.html` — replaced empty `<th>` with `.sr-only` `Actions`, removed watchlist `aria-live` flood and unused `watchRowTestId`, added `data-label`, `data-rate`, and `history-truncation-hint`, extracted `bindResizeLayout`, added `safeStorage()` + defensive `detachResize?.()`, validated submitter direction at runtime, and surfaced close errors.
- `tests/unit/{history,positions,watchlist,layout,meta}.spec.ts` — added 10 new UI and resize-throttling unit tests.

### 4. E2E, Screenplay, axe-core a11y, and lint upgrades (`ce8764a`)

**Files changed:**
- `tests/support/login.ts`, `tests/support/a11y.ts`, `tests/support/prices.ts` — deduplicated 7 `login()` helpers, added reusable WCAG contrast + `@axe-core/playwright` + DOM a11y helpers, and delegated `gbp()` to `formatGbpPence`.
- `tests/screenplay/{core,tasks,questions}.ts` — wrapped `attemptsTo`/`asks` in `test.step`, fixed multi-position `ClosePosition`, added `TheOpenPositionIds` and `TheRecordedConversionRate`.
- `tests/e2e/{watchlist,order,close,jpy-sell,reload,responsive,a11y}.spec.ts`, `tests/e2e/mobile/{breakpoints,journeys,a11y}.mobile.spec.ts`, `eslint.config.mjs` — added `account-equity` checks, genuine Playwright `.click()` in `jpy-sell.spec.ts`, mobile multi-position + `PlaceMarketOrder.sell` journey, strict `clientWidth` + `viewportSize` + zero-clipping checks at `0.10`/`100.00` lots, desktop + mobile axe-core WCAG specs, and `eslint-plugin-playwright` coverage on `tests/screenplay/**`.

### 5. CI supply-chain pinning, weekly dependency audit, and probe hygiene (`6bf104f`)

**Files changed:**
- `.github/workflows/ci.yml` — pinned all 6 GitHub Actions to verified 40-char SHAs with `persist-credentials: false`, scoped workflow `cancel-in-progress` to `pull_request`, and added `pages-deploy` job-level concurrency on `deploy`.
- `.github/workflows/dependency-audit.yml`, `docs/dependency-audit-policy.md` — added Monday `06:00 UTC` scheduled + `workflow_dispatch` + PR path-filtered audit workflow (`contents: read`, JSON artefact upload) and policy doc.
- `playwright.config.ts`, `scripts/probe-playwright-server-ownership.mjs`, `vite.config.ts`, `tests/unit/workflow-gate.spec.ts` — pinned `VITE_BASE_PATH: '/'` in `webServer`, added `Connection: close` + `closeAllConnections()`, exported `resolveBasePath`, and added fail-closed `validateWorkflowContract` negative controls.

---

## Technical Decisions

| Decision | Rationale | Alternatives rejected |
|---|---|---|
| `Q-1(a)`: Keep `GBP/USD` MVP feed rate + add `rateDecimals` to conversion helpers + document ~155x `USD/JPY` caveat in §5.3 | Eliminates the silent 100x API trap in `quoteCentsToGbpPence` without destabilising deterministic MVP feed behaviour | Synthetic `GBP/JPY` cross-rate in `feed.ts` (`Q-1(b)`) |
| `Q-2(a)`: Add `@axe-core/playwright@^4.14.1` (`devDependencies` only) to `npm run verify` across all 3 projects | Prevents colour-contrast and ARIA regressions across both Chromium and WebKit while keeping zero runtime dependencies and zero audit vulnerabilities | Built-in contrast/DOM assertions only (`Q-2(b)`) |
| `Q-3(a)`: Defer stale merged topic-branch pruning to a separate post-merge ops step | Keeps this PR strictly scoped to `MF-MAINT-02` deliverables without mutating remote historical refs during review | Deleting remote branches during PR execution (`Q-3(b)` / inline pruning) |
| Scope fixed table column widths inside `@media (min-width: 600px)` | Higher-specificity `:nth-child()` widths otherwise override `width: auto` inside `@media (max-width: 599px)` cards — caught immediately by our new zero-clipping mobile test | Using `!important` overrides on mobile cells |

---

## Documentation Updates

- `docs/backlog.md` — v20 opened `MF-MAINT-02`, recorded `LIFECYCLE-P7-B3`, updated design reference to v0.9.
- `docs/design-document.md` — v0.9 added missing v0.8 history row, §5.3 ~155x `USD/JPY` caveat, `rateDecimals`, integer tenths swap, and automated `@axe-core/playwright` verification.
- `docs/dependency-audit-policy.md` — new dependency audit and weekly monitoring policy (`XPS-01` D6).
- `CHANGELOG.md` — reconciled `[Unreleased]` for `MF-MAINT-02`, `LIFECYCLE-P7-B3`, `MF-MAINT-01`, and Phase 7 `GEMINI-01..05`.
- `README.md` — updated suite inventory (`140 unit tests + 36 Playwright executions`), handover link (`v3`), and weekly audit workflow references.
- `docs/walkthroughs/2026-12-16_mf-maint-02-review-remediation.md` — versioned batch walkthrough archived in repository.

---

## Lessons Learned

- CSS `:nth-child(k)` rules have specificity `(0, 2, 1)`, beating `.positions td` `(0, 1, 1)` inside mobile media queries. Scoping desktop column widths strictly inside `@media (min-width: 600px)` prevents cascade leaks cleanly — and asserting `cell.scrollWidth <= cell.clientWidth + 1` caught the issue on the first run across both engines.
- Writing cross-platform regexes (`\r?\n`) in workflow-contract negative-control fixtures avoids Windows CRLF mismatches where `.replace('...\n', '')` silently becomes a no-op.
- Always run a fresh `npm ci` + full lock-only audit before cutting implementation commits: `GHSA-rfgr-cjwv-66j6` on `semver@7.8.5` had been published between planning (14 Dec) and execution (16 Dec) and was cleanly patched to `semver@7.8.6` within existing manifest ranges.

---

## Recommendations / Next Steps

- [ ] Owner reviews PR and explicitly authorises merge to `main` — Gary Brooks / High
- [ ] Post-merge: inspect integrated `main` CI (`verify -> pages -> deploy`), verify live GitHub Pages assets and synthetic Pixel 7 + iPhone 14 contrast/layout checks, and close `MF-MAINT-02` in `docs/backlog.md` (v21) + plan Outcome — Post-merge / High
- [ ] Post-merge: author paired handover `v4` in `test-automation-portfolio` (`session-notes/`) and prune confirmed-merged legacy topic branches per `Q-3(a)` — Post-merge / Medium

---

*Session logged: 2026-12-16. Author: Antigravity (executing owner-approved MF-MAINT-02 v1).*
