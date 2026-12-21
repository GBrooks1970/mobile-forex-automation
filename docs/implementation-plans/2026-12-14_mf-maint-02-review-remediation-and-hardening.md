---
version: 1
created: 2026-12-14T21:40Z
updated: 2026-12-21T16:33Z
project: mobile-forex-automation
type: implementation-plan
item: MF-MAINT-02
status: implemented
approved: "2026-12-16"
approved-by: Gary Brooks
merge-authority: owner
delivered: "2026-12-21"
delivered-by: Antigravity under Gary Brooks authority
pull-request: https://github.com/GBrooks1970/mobile-forex-automation/pull/46
merge-commit: e7dfbab02174c6e1bdbf5159555046a34731b265
language: en-GB
---

# Implementation plan: MF-MAINT-02 - Review remediation, mobile UI repair, and CI hardening

**Goal.** Reopen one bounded maintenance item under approved portfolio umbrella plan `XPS-01 v1` (Tranche 1) to remediate all eight findings (`R-1` to `R-8`) from the merged [Antigravity Gemini 4 v1 code review](../../.review/CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z/01_EXECUTIVE_SUMMARY.md), eliminate every Section D contradiction against [docs/backlog.md](../backlog.md), add the portfolio-wide weekly scheduled dependency-audit workflow authorised by `XPS-01` Decision D6, and restore complete alignment between the live GitHub Pages demo, the test suite, and canonical documentation.

  - **In scope:**
    - Repair the live `.close-btn` white-on-white contrast regression (`R-1`, HIGH) and restore explicit contrast and accessible focus styling.
    - Fix mobile Trade History horizontal overflow and Open Positions column clipping on sub-600 px viewports, and replace the flawed `window.innerWidth` assertion in `breakpoints.mobile.spec.ts` (`R-2`, HIGH).
    - Repair pure domain defects in `src/core/pnl.ts` (integer tenths + symmetric half-away-from-zero rounding in `swapQuoteCents`, scale-explicit `quoteCentsToGbpPence`) and `src/core/validate.ts` (positive safe-integer guards on entry, exit, SL, TP, and finite `closedAtMs`) (`R-3`, MEDIUM).
    - Fix accessibility regressions (`R-4`, MEDIUM): remove the 6.25 Hz `aria-live="polite"` flood on watchlist price cells, replace the empty `<th scope="col"></th>` in Open Positions with a visually hidden `Actions` heading, and gate accessibility automatically (`@axe-core/playwright` if approved under Q-2, plus deterministic contrast and ARIA assertions).
    - Close test-oracle, Screenplay, and workflow-gate gaps (`R-5`, MEDIUM; `XPS-01` Themes 2 and 3): unit-test `MAX_DISPLAYED_HISTORY_ROWS` with a truncation hint, clean up and unit-test rAF resize throttling, assert `account-equity` in E2E, fix multi-position `ClosePosition` + Playwright `test.step` narratives + `PlaceMarketOrder.sell` coverage, deduplicate the 7 `login()` helpers, expose closed conversion rate so `jpy-sell.spec.ts` uses real Playwright `.click()`, extend `eslint-plugin-playwright` to `tests/screenplay/**`, and upgrade `workflow-gate.spec.ts` with fail-closed negative controls and real `vite.config.ts` import.
    - Harden CI, supply chain, and local preview isolation (`R-6`, LOW; `XPS-01` Themes 1 and 5 + D6): add `.github/workflows/dependency-audit.yml` (weekly scheduled + `workflow_dispatch` + PR path-filtered) and `docs/dependency-audit-policy.md`, protect `main` Pages deployments from `cancel-in-progress`, pin all GitHub Actions in both workflows to verified 40-character commit SHAs, pin `VITE_BASE_PATH: '/'` in `playwright.config.ts` `webServer`, and close keep-alive sockets in `scripts/probe-playwright-server-ownership.mjs`.
    - Add defence-in-depth hardening (`R-8`, LOW): validate `userId` format and positive safe-integer `balancePence` in `loadProfile`, guard `localStorage` calls with `try/catch`, escape interpolated attributes across `positions.ts` and `history.ts`, validate order-form submitter direction at runtime, and surface close errors in `order-errors`.
    - Reconcile documentation and Section D contradictions (`R-7`, LOW; `XPS-01` Theme 4): update `docs/backlog.md` (recording `LIFECYCLE-P7-B3` and `MF-MAINT-02`), `CHANGELOG.md`, `docs/design-document.md`, `README.md`, and stale comments; remove unused `watchRowTestId`; and refresh the parent-repository handover to `v4` after delivery per `XPS-01` Decision D2.
  - **Excluded:**
    - Native Flutter / Appium / Maestro mobile work (deferred Phase B per [ADR-0001](../adr/ADR-0001-approach.md)).
    - Durable trading ledger or balance persistence across reloads (profile-only persistence remains normative per [ADR-0002](../adr/ADR-0002-profile-only-persistence.md)).
    - UI exposure of SL/TP inputs, `STOP_LOSS`/`TAKE_PROFIT` auto-closure, overnight swap UI, or live market data feeds.
    - Major toolchain migrations (`vite` 8, `vitest` 5, `typescript` 7, `@playwright/test` 1.66) unrelated to security advisories.
    - Modifying immutable historical artefacts (`.review/` folders including the historical `CODE_REVIEW_Gemini_v1_20260807T1410Z` index filename, prior `docs/implementation-logs/`, prior `docs/implementation-plans/`, or prior `session-notes/`).
    - Merging any PR autonomously (owner retains explicit merge authority for every PR).
  - **Acceptance criteria:**
    - Clean `npm ci` + `npm audit --audit-level=high` + `npm audit --package-lock-only` + `npm audit --package-lock-only --omit=dev` all exit `0` with `0` vulnerabilities.
    - `npm run verify` passes on Node 24 with `0` warnings and `0` skipped tests, covering `tsc --noEmit`, `eslint . --max-warnings 0` (including `tests/screenplay/**`), hardened `probe-playwright-server-ownership.mjs`, expanded Vitest suite (all 98 baseline tests plus new unit and negative-control tests), and expanded Playwright suite across `chromium-desktop`, `mobile-pixel`, and `mobile-iphone`.
    - On emulated iPhone 14 (WebKit, 390 px) and Pixel 7 (Chromium, 412 px): `.close-btn` computed colour contrast is >= 4.5:1 (no white-on-white), `document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1` and `<= viewportWidth + 1` in both open-position and closed-trade states (tested at `0.10` and `100.00` lots), and no visible position or history cell is horizontally clipped (`cell.scrollWidth <= cell.clientWidth + 1`).
    - Every mandatory failing negative control listed in the Verification section fails deterministically before passing on the clean tree.
    - Both `.github/workflows/ci.yml` and `.github/workflows/dependency-audit.yml` pass on the PR (with `deploy` skipped on PR), and after owner-authorised merge, `main` CI (`verify -> pages -> deploy`) passes and the live GitHub Pages demo matches the deployed revision with verified `.close-btn` contrast and mobile layout.

## Evidence gathered before planning

All checks below ran read-only on 2026-12-14 against `mobile-forex-automation` `main` at `7303f8d949e1204da4eb918d7cbcd8923a6baf8e` (PR #45, merging `CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z`) on Windows with Node `v24.18.0` and npm `11.16.0`. No source files, lockfiles, dependencies, or Git refs were mutated.

| Finding | Consequence for the plan |
|---|---|
| `git status --short --branch` reported clean `main...origin/main` at `7303f8d`; `gh pr list --state open` returned `0` open PRs; latest 5 `main` CI runs (`49342113089`, `48983311015`, `48981625831`, `48742366470`, `48740553408`) all succeeded. | Clean starting baseline with no concurrent PR conflicts. |
| Live read-only `npm audit --package-lock-only`, `--omit=dev`, and `--audit-level=high` all exited `0` (`{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}`) against lock blob `fdccc65c36c5edb2a5024760e257132cf9cdf25d`. Local untracked `node_modules/` still holds pre-PR #41 installs (`vitest@4.1.10`, `vite@7.3.6`, `eslint@10.7.0`). | No current npm security advisories need lockfile patching, unless `@axe-core/playwright` is added under Q-2 (which must keep all audits at `0`). Step 2 runs `npm ci` to sync local `node_modules/` cleanly before running checks. |
| No scheduled dependency-audit workflow exists under `.github/workflows/` (only `ci.yml`). Reference template `gb.automation.smoketests.sudoku.poc/.github/workflows/dependency-audit.yml` runs Mondays `06:00 UTC` with `contents: read`, `workflow_dispatch`, and PR path filter. | Satisfy `XPS-01` Decision D6 by adding `.github/workflows/dependency-audit.yml` and `docs/dependency-audit-policy.md`, verified by `workflow-gate.spec.ts` and live PR execution. |
| Verified `src/style.css` L30-35 and L83: `.close-btn` inherits `color: #fff` from L32 and overrides `background: #fff` at L83. Review probe confirmed `rgb(255, 255, 255)` on `rgb(255, 255, 255)` (1.0:1) on iPhone 14 and Pixel 7 (`R-1`). | Decouple `.close-btn` from accent buttons, move touch properties to a shared interactive rule, set explicit `color: var(--ink)`, and add automated contrast verification. |
| Verified `src/style.css` L78-90 and `tests/e2e/mobile/breakpoints.mobile.spec.ts` L44-57: `.history` overflows iPhone 14 (`433` vs `390`) and Pixel 7 (`434` vs `412`) after closing a `0.10`-lot trade; `.positions` clips 6-7 of 7 cells (`44-47 px`); Pixel 7 stretches `window.innerWidth` to `434` masking overflow (`R-2`). | Implement mobile stacked-card presentation below `600 px` (plus `.table-scroll` safety wrapper at `>= 600 px`) and update `breakpoints.mobile.spec.ts` to assert `clientWidth`, `viewportSize`, post-close state, `100.00`-lot width, and zero cell clipping. |
| Verified `src/core/pnl.ts` L77-85, L115-148 and `src/core/validate.ts` L49-95: `swapQuoteCents('GBP/USD', 'BUY', 1, 1, false)` evaluates `Math.round(-0.5)` -> `-0`; `quoteCentsToGbpPence` hardcodes `100_000`; `validateOpen` / `validateClose` admit negative, fractional, and `NaN` SL, TP, and `closedAtMs` (`R-3`). | Refactor `swapQuoteCents` to integer tenths + `divRound`, add `rateDecimals` to `quoteCentsToGbpPence`, guard all prices and timestamps with `Number.isSafeInteger`, and confirm `GBP/JPY` feed fidelity in Q-1. |
| Verified `src/ui/watchlist.ts` L15 (`aria-live="polite" aria-atomic="true"` ticking every 800 ms across 5 cells) and `src/ui/positions.ts` L40 (empty `<th scope="col"></th>`) (`R-4`). | Remove `aria-live` from ticking price cells, add `.sr-only` `Actions` header text, and gate with automated accessibility checks (Q-2). |
| Verified `src/ui/history.ts` L21-29 (untested 50-row cap, no UI hint), `src/main.ts` L110-169 (`detachResize` omitted on re-render, unasserted `account-equity`, unchecked `submitter.value`, silent close error), `tests/unit/workflow-gate.spec.ts` (substring Vite check, no `if: always()` check), `tests/screenplay/` (`ClosePosition` checks `positions-empty`, unused `toString()`/`sell`, excluded from `eslint-plugin-playwright`), 7 duplicate `login()` helpers, and `jpy-sell.spec.ts` DOM `close.click()` inside `evaluate` (`R-5`, `R-8`). | Add targeted unit, E2E, Screenplay, lint, and fail-closed workflow-gate checks; validate `localStorage` `userId`/`balancePence` + `try/catch` storage guards + shared `escapeHtml`. |
| Verified `.github/workflows/ci.yml` (`cancel-in-progress: true` on `main`, mutable `@v5/@v6/@v7` tags), `playwright.config.ts` (inherits ambient `VITE_BASE_PATH`), and `scripts/probe-playwright-server-ownership.mjs` (no `Connection: close` or `closeAllConnections()`) (`R-6`). Resolved exact GitHub commit SHAs via `gh api` on 2026-12-14. | Scope `cancel-in-progress` to `pull_request`, pin all actions to verified 40-char SHAs, force `VITE_BASE_PATH: '/'` in Playwright `webServer`, and close server connections cleanly in the probe. |
| Verified doc drift (`R-7`): `docs/backlog.md` v19 omits `LIFECYCLE-P7-B3`; `CHANGELOG.md` stops at `CODEX-10` / 97 unit tests; `docs/design-document.md` v0.8 header lacks a `v0.8` history row; `README.md` L30 links handover `v1` instead of `v3` (`v4` after delivery); stale comments in 7 files and unused `watchRowTestId`; 14 merged local and 15 merged remote topic branches remain. | Reconcile all maintained docs in one pass, clean stale comments and dead export, queue handover `v4` in `test-automation-portfolio` post-merge (D2), and confirm optional branch pruning (Q-3). |

## Proposed design

### 1. Visual contrast and mobile responsive tables (`R-1`, `R-2`, `R-4`)

- **CSS cascade and touch-target extraction (`src/style.css`):**
  - Move `touch-action: manipulation; -webkit-tap-highlight-color: transparent;` into a shared interactive-control rule (`button, input, select`).
  - Restrict the primary dark-accent button block to `.login-pane button, .session-info button`.
  - Give `.close-btn` explicit self-contained contrast (`background: #fff; color: var(--ink); border: 1px solid #c8d1da;`) plus a `:focus-visible` indicator (`outline: 2px solid var(--accent); outline-offset: 2px;`). `#16202b` on `#ffffff` yields ~16.2:1 contrast (far above WCAG 2.1 AA 4.5:1).
  - Add a standard visually hidden `.sr-only` utility class for assistive labels.
- **Mobile-first table layout without overflow or clipping (`src/style.css`, `src/ui/positions.ts`, `src/ui/history.ts`):**
  - *Selected design (Option B - mobile stacked cards below `600 px` + `.table-scroll` safety container at `>= 600 px`):*
    - Add semantic `data-label="..."` attributes to each `<td>` in `positions.ts` and `history.ts` (`Pair`, `Side`, `Lots`, `Entry`, `Price`/`Exit`, `P&L`/`Net P&L`, `Action`) and wrap both tables in `<div class="table-scroll">`.
    - At `@media (max-width: 599px)` (covering both iPhone 14 at 390 px and Pixel 7 at 412 px): visually hide `thead` using `.sr-only` rules (not `display: none`), render each data `<tr>` as a compact bordered card (`display: grid` / vertical key-value rows using `td::before { content: attr(data-label); }`), and anchor the `Close` button on its own full-width or dedicated row so P&L tick updates cannot move the tap target (preserving the MF-10 touch-stability invariant). Note: CSS `::before` pseudo-elements do not alter DOM `textContent`, so all existing `data-testid` selectors and exact text assertions remain 100% unchanged.
    - At `>= 600 px` (tablet and desktop): retain native `<table>` layout with `table-layout: fixed` on `.positions`, readable explicit column widths, and `.table-scroll { overflow-x: auto; max-width: 100%; }` as a defence-in-depth overflow guard.
  - *Alternative considered (Option A - horizontal scroll container only):* Keep 6- and 7-column horizontal tables on mobile inside `overflow-x: auto` with `min-width: 560px`. Simpler CSS with zero ARIA-table-role subtlety, but forces mobile users to swipe sideways to read P&L or reach the `Close` button. Option B delivers legible zero-swipe mobile UX while still retaining `.table-scroll` at wider viewports; automated `@axe-core/playwright` checks on both Chromium and WebKit will verify clean accessibility semantics (or explicit ARIA table roles if needed).
- **Accessibility repair (`src/ui/watchlist.ts`, `src/ui/positions.ts`):**
  - Remove `aria-live="polite" aria-atomic="true"` from `<td class="pair-price">` in `src/ui/watchlist.ts` (L15). Retain `aria-label="Close position ..."` on `.close-btn` (`src/ui/positions.ts` L21).
  - Replace `<th scope="col"></th>` (`src/ui/positions.ts` L40) with `<th scope="col"><span class="sr-only">Actions</span></th>`.

### 2. Pure domain core and validation (`R-3`)

- **Integer swap arithmetic (`src/core/pnl.ts`):**
  - Guard `divRound(a, b)` so `a === 0` returns `0` cleanly (never `-0`), and compute `const result = sign * Math.floor((abs + babs / 2) / babs); return result === 0 ? 0 : result;`.
  - Introduce integer swap rates in tenths of a point (`defaultSwapRateTenths(direction): number` returning `-5` for `BUY` and `1` for `SELL`; keep exported `defaultSwapRatePoints` for compatibility).
  - Compute `swapQuoteCents` via `divRound(volumeLots2 * rateTenths * (isJpyQuoted(pair) ? 100 : 1) * days, 10)`. Result: `swapQuoteCents('GBP/USD', 'BUY', 1, 1, false)` -> `-1` (never `-0`), and `swapQuoteCents('GBP/USD', 'BUY', 5, 1, false)` -> `-3` (exact symmetric half-away-from-zero).
- **Scale-explicit currency conversion (`src/core/pnl.ts`, `src/core/feed.ts`):**
  - Add optional `rateDecimals = 5` parameter to `quoteCentsToGbpPence(quoteCents, gbpQuoteRatePts, rateDecimals = 5)` and thread optional `rateDecimals` through `grossPnlGbpPence` and `netPnlGbpPence` (validating `Number.isInteger(rateDecimals) && rateDecimals >= 0`, using `10 ** rateDecimals`).
  - Default recommendation (Decision Q-1 Option a): retain `createFeed.gbpQuoteRatePts` returning live `GBP/USD` (`rateDecimals = 5`), document the exact ~155x `USD/JPY` magnitude caveat in `docs/design-document.md` section 5.3, and pin 3-decimal `GBP/JPY` conversion behaviour in `tests/unit/pnl.spec.ts` and `tests/unit/boundaries.spec.ts`. If the owner chooses Q-1 Option b, derive a deterministic integer synthetic `GBP/JPY` cross-rate (`divRound(gbpUsd * usdJpy, 100_000)` at `rateDecimals = 3`) in `feed.ts` and update `Portfolio`, `jpy-sell.spec.ts`, and `docs/design-document.md` section 5.3 together.
- **Fail-closed safe-integer validation (`src/core/validate.ts`):**
  - Helper `isPositiveSafeInt(v: number): boolean` (`Number.isSafeInteger(v) && v > 0`).
  - Enforce `isPositiveSafeInt` on `entryPricePts`, `exitPricePts`, and any non-null `stopLossPts` / `takeProfitPts` (rules `entry-positive`, `sl-positive`, `tp-positive`, `exit-positive`), checking price validity before directional side comparisons so `NaN` or negative inputs can never silently pass.
  - In `validateClose`, require `Number.isSafeInteger(trade.openedAtMs)` and `Number.isSafeInteger(closedAtMs)` before comparing `closedAtMs < trade.openedAtMs` so `NaN` / `Infinity` timestamps always emit a violation.

### 3. Defence-in-depth and UI resilience (`R-8`, `R-5`)

- **Shared HTML escaping (`src/ui/escapeHtml.ts`):** Extract `escapeHtml` from `src/main.ts` and apply it to all non-literal interpolated attributes and cells in `src/main.ts`, `src/ui/positions.ts` (`tradeId`, `currencyPair`, `tradeDirection`), and `src/ui/history.ts` (`historyId`, `tradeId`, `currencyPair`, `tradeDirection`, `closeReason`).
- **Hardened `localStorage` session boundary (`src/app/session.ts`):**
  - Validate `/^demo-[0-9a-f]{8}$/.test(userId)` and `Number.isSafeInteger(balancePence) && balancePence > 0` inside `loadProfile`.
  - Wrap `store.getItem`, `store.setItem`, and `store.removeItem` in `try/catch` so restricted storage environments degrade cleanly to in-memory session state instead of throwing during app boot.
- **Explicit form submitter validation, close-error feedback, resize cleanup, and history truncation hint (`src/main.ts`, `src/ui/layout.ts`, `src/ui/history.ts`, `src/app/portfolio.ts`):**
  - Validate `const rawDir = submitter?.value; if (rawDir !== 'BUY' && rawDir !== 'SELL') return;` in `orderForm` submit handling (preventing unintended `SELL` on Enter while keeping all `Buy` / `Sell` button clicks and taps unchanged).
  - In `closePosition`, display `outcome.violations.map((v) => v.message).join('; ')` in `[data-testid="order-errors"]` when `!outcome.ok`.
  - Call `detachResize?.(); detachResize = null;` at the top of `renderShell`, and extract `bindResizeLayout(win, onLayout)` into `src/ui/layout.ts` for direct Vitest unit coverage of rAF coalescing and cleanup.
  - In `src/ui/history.ts`, render `<p class="hint" data-testid="history-truncation-hint">Showing latest ${MAX_DISPLAYED_HISTORY_ROWS} of ${rows.length} trades</p>` whenever `rows.length > MAX_DISPLAYED_HISTORY_ROWS`.
  - Store `conversionRatePts: number | null` on `TradeHistoryRow` (and render `data-rate="..."` on history `<tr>` in `src/ui/history.ts`) so `tests/e2e/jpy-sell.spec.ts` can close positions with genuine user-level Playwright `.click()` and verify exact race-free P&L from the app-recorded exit price and conversion rate.

### 4. Test harness, Screenplay, and fail-closed workflow gates (`R-5`, Themes 2 and 3)

- **Shared E2E login helper (`tests/support/login.ts`):** Consolidate the 7 duplicated `login()` functions across `tests/e2e/*.spec.ts` and `tests/e2e/mobile/breakpoints.mobile.spec.ts` into one parameterised helper (`click` for desktop, `tap` for mobile).
- **Screenplay improvements (`tests/screenplay/core.ts`, `tests/screenplay/tasks.ts`, `tests/e2e/mobile/journeys.mobile.spec.ts`):**
  - Wrap `Actor.attemptsTo` and `Actor.asks` in Playwright `test.step(...)` using `task.toString().replace('#actor', this.name)` and `${this.name} asks ${question.toString()}` so business narratives appear in traces and HTML reports.
  - Fix `ClosePosition.performAs` to wait for `expect(page.getByTestId(\`position-\${this.tradeId}\`)).toBeHidden()` instead of `positions-empty` visible.
  - Add a focused mobile multi-position / `PlaceMarketOrder.sell` Screenplay journey exercising both `PlaceMarketOrder.sell` and multi-position `ClosePosition`.
  - Extend `eslint.config.mjs` to lint `tests/screenplay/**/*.ts` with `eslint-plugin-playwright` (disabling only `playwright/no-standalone-expect` where Tasks encapsulate assertions, while keeping `no-wait-for-timeout`, `missing-playwright-await`, and locator best-practice rules active).
- **Equity E2E assertions (`tests/e2e/order.spec.ts`, `tests/e2e/close.spec.ts`):** Assert `account-equity` atomically alongside `position-pnl` during open-position ticks and equal to `account-balance` after close.
- **Accessibility E2E gate (`tests/e2e/a11y.spec.ts` / `tests/e2e/mobile/breakpoints.mobile.spec.ts`):**
  - Always assert `.close-btn` WCAG luminance contrast >= 4.5:1, non-empty `<th>` headers, and zero `aria-live` attributes on `.pair-price` cells.
  - Under Q-2 Option a (recommended), add `@axe-core/playwright` (`^4.14.1`, MPL-2.0, `devDependencies` only) and run zero-violation WCAG 2.0/2.1/2.2 A & AA scans on login, open-position, and closed-history states across desktop Chromium, Pixel 7 Chromium, and iPhone 14 WebKit.
- **Fail-closed workflow-gate and Vite-config contract suite (`tests/unit/workflow-gate.spec.ts`):**
  - Extract a pure `validateWorkflowContract(ciYaml, auditYaml)` helper tested against both live workflow files and negative-control mutated fixtures (proving failure on `if: always()` / `if: failure()` bypasses on `pages`/`deploy`, `cancel-in-progress: true` on `main`, unpinned tag actions like `@v7`, missing `timeout-minutes`, or `pages: write` inside `dependency-audit.yml`).
  - Import `vite.config.ts` dynamically (or extract `resolveBasePath(env)` imported by both `vite.config.ts` and the test, plus direct dynamic import of `vite.config.ts`) instead of raw source-text substring matching.

### 5. CI supply-chain pinning, Pages concurrency, weekly audit, and probe hygiene (`R-6`, Theme 5, D6)

- **Exact verified GitHub Actions SHA pins (resolved via `gh api` on 2026-12-14):**
  - `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7` (with `persist-credentials: false`)
  - `actions/setup-node@249970729cb0ef3589644e2896645e5dc5ba9c38 # v6`
  - `actions/upload-artifact@b7c566a772e6b6bfb58ed0dc250532a479d7789f # v6`
  - `actions/configure-pages@45bfe0192ca1faeb007ade9deae92b16b8254a0d # v6`
  - `actions/upload-pages-artifact@fc324d3547104276b827a68afc52ff2a11cc49c9 # v5`
  - `actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5`
- **CI concurrency fix (`.github/workflows/ci.yml`):** Set workflow-level `cancel-in-progress: ${{ github.event_name == 'pull_request' }}` and add job-level `concurrency: { group: pages-deploy, cancel-in-progress: false }` on `deploy` so consecutive merges to `main` queue cleanly instead of cancelling an in-flight Pages deployment.
- **Weekly scheduled dependency-audit workflow (`.github/workflows/dependency-audit.yml` + `docs/dependency-audit-policy.md`, per `XPS-01` D6):**
  - Schedule `0 6 * * 1` (Mondays 06:00 UTC) + `workflow_dispatch` + `pull_request` on paths `[.github/workflows/dependency-audit.yml, package.json, package-lock.json]`.
  - Strict `permissions: { contents: read }`, `concurrency: { group: dependency-audit-${{ github.ref }}, cancel-in-progress: false }`, `timeout-minutes: 10`, Node 24, `npm ci`, `npm audit --audit-level=high`, plus lock-only JSON captures (`--json` and `--omit=dev --json`) uploaded as 7-day artefacts via SHA-pinned `actions/upload-artifact`.
- **Playwright env isolation and ownership-probe socket cleanup:**
  - In `playwright.config.ts` `webServer`, set `env: { ...process.env, VITE_BASE_PATH: '/' }` so ambient subpath builds cannot break `npm run verify`.
  - In `scripts/probe-playwright-server-ownership.mjs`, send `'Connection': 'close'` on responses and call `unrelatedServer.closeAllConnections()` inside `finally`.

### 6. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| CSS `display: grid` on mobile `<table>`/`<tr>`/`<td>` could affect implicit table ARIA roles in WebKit or Chromium. | Medium | Medium | Verify both Pixel 7 (Chromium) and iPhone 14 (WebKit) with `@axe-core/playwright` (Q-2) and explicit table/row semantic tests; keep `.sr-only` `<thead>` and add explicit roles only if an engine strips implicit semantics. |
| Adding `@axe-core/playwright` (if Q-2 Option a approved) introduces new transitive dev packages. | Low | Medium | Run `npm audit --package-lock-only` and `npm audit --omit=dev` immediately after adding; stop and present a revised plan if any advisory appears. |
| Exposing `conversionRatePts` on `TradeHistoryRow` alters a domain interface shape. | Low | Low | Update all test fixtures constructing `TradeHistoryRow`, run `tsc --noEmit` across the whole repo, and keep all existing PRS fields unchanged. |
| Synthetic `GBP/JPY` cross-rate (only if owner picks Q-1 Option b) changes displayed P&L on `USD/JPY`. | Low | Medium | Gated explicitly on owner decision Q-1; default Option a keeps existing feed behaviour intact while eliminating the silent 100x API trap in `quoteCentsToGbpPence`. |

## Steps

Implementation begins ONLY after explicit owner approval of `MF-MAINT-02 v1` (including Decisions Q-1 to Q-3) and recording that approval on the working branch first.

1. **Record approval and open backlog tracking (first commit on branch `maint/mf-maint-02-review-remediation` from `origin/main` at `7303f8d`):**
   - Update this plan's frontmatter (`status: approved`, `approved: "<UTC date>"`, `approved-by`, `merge-authority: owner`), append the owner's decision summary under `## Owner authorisation`, update `docs/implementation-plans/_index.md`, and open `MF-MAINT-02` (plus record delivered `LIFECYCLE-P7-B3`) in `docs/backlog.md` (v20). Commit planning and backlog records before any code edit.
   - Move frontmatter to `status: in-progress`, `delivered: in-progress` as implementation begins.
2. **Sync clean local dependencies and capture pre-fix baseline:**
   - Run `npm ci`, `npm audit --audit-level=high`, `npm audit --package-lock-only`, and `npm audit --package-lock-only --omit=dev` on Node 24; confirm `0` vulnerabilities and clean baseline pass (98 unit tests, 31 Playwright executions).
   - If Q-2 Option a is approved, install `@axe-core/playwright@^4.14.1` (`--save-dev`), re-run all three npm audit commands, and confirm `0` vulnerabilities before proceeding.
3. **Repair pure domain core and defence-in-depth validation (`R-3`, `R-8`):**
   - Edit `src/core/pnl.ts` (integer tenths swap via `divRound`, `-0` guard, `rateDecimals` on `quoteCentsToGbpPence` / `grossPnlGbpPence` / `netPnlGbpPence`), `src/core/validate.ts` (positive safe-integer guards on entry/exit/SL/TP and finite safe-integer `closedAtMs`), `src/core/types.ts` (add `conversionRatePts: number | null` on `TradeHistoryRow`), `src/core/format.ts` (fix `-GBP 1,234.56` comment), `src/core/feed.ts` (apply Q-1 choice), `src/app/portfolio.ts` (record `conversionRatePts` on close), and `src/app/session.ts` (`userId` regex, positive safe-integer `balancePence`, `try/catch` storage wrappers).
   - Add unit tests in `tests/unit/pnl.spec.ts`, `tests/unit/boundaries.spec.ts`, `tests/unit/validate.spec.ts`, `tests/unit/session.spec.ts`, and `tests/unit/portfolio-close.spec.ts`.
4. **Repair UI visual contrast, mobile responsive tables, accessibility, and escaping (`R-1`, `R-2`, `R-4`, `R-5`, `R-8`):**
   - Add `src/ui/escapeHtml.ts`; update `src/style.css` (`.close-btn` contrast, shared touch rule, `.sr-only`, `.table-scroll`, `@media (max-width: 599px)` stacked cards, remove stale MF-01 comment).
   - Update `src/ui/positions.ts` (escaped attributes, `data-label`, `.table-scroll`, `<span class="sr-only">Actions</span>`), `src/ui/history.ts` (escaped attributes, `data-label`, `data-rate`, `.table-scroll`, truncation hint), `src/ui/watchlist.ts` (remove `aria-live` from price cells, remove dead `watchRowTestId`), `src/ui/layout.ts` (extract `bindResizeLayout`), `src/main.ts` (shared `escapeHtml`, defensive `detachResize?.()`, runtime submitter direction check, close-error feedback, clean comment), and `index.html` (clean comment).
   - Add `tests/unit/history.spec.ts`, `tests/unit/positions.spec.ts`, `tests/unit/watchlist.spec.ts`, and expand `tests/unit/layout.spec.ts` and `tests/unit/meta.spec.ts` (clean comment).
5. **Upgrade E2E, Screenplay, accessibility, and lint gates (`R-1`, `R-2`, `R-4`, `R-5`):**
   - Add `tests/support/login.ts` and refactor the 7 specs (`watchlist`, `order`, `close`, `jpy-sell`, `reload`, `responsive`, `mobile/breakpoints.mobile`) to use it; update `tests/support/prices.ts` (`gbp` comment and delegation to `formatGbpPence`).
   - Update `tests/screenplay/core.ts` (`test.step` wrapping), `tests/screenplay/tasks.ts` (`ClosePosition` waits for specific row hidden), `tests/e2e/mobile/journeys.mobile.spec.ts` (exercise `PlaceMarketOrder.sell` + multi-position close), `tests/e2e/order.spec.ts` and `tests/e2e/close.spec.ts` (`account-equity` assertions), `tests/e2e/jpy-sell.spec.ts` (genuine `.click()` reading `data-rate`), and `tests/e2e/mobile/breakpoints.mobile.spec.ts` (`clientWidth` + `viewportSize`, open + post-close states at `0.10` and `100.00` lots, zero cell clipping, `.close-btn` contrast >= 4.5:1).
   - Add accessibility verification (`tests/e2e/a11y.spec.ts` and mobile states with `@axe-core/playwright` if Q-2 Option a approved, or built-in contrast/ARIA assertions under Option b).
   - Update `eslint.config.mjs` to lint `tests/screenplay/**/*.ts` with `eslint-plugin-playwright`.
6. **Harden CI, weekly dependency audit, Playwright config, and server-ownership probe (`R-6`, D6, Themes 2 and 5):**
   - Update `.github/workflows/ci.yml` (`cancel-in-progress: ${{ github.event_name == 'pull_request' }}`, dedicated `deploy` concurrency, 40-char SHA pins for all 6 actions, `persist-credentials: false`).
   - Create `.github/workflows/dependency-audit.yml` (Monday `06:00 UTC` schedule, `workflow_dispatch`, PR path filter, `contents: read`, SHA-pinned actions, `npm audit --audit-level=high`, JSON artefact upload) and `docs/dependency-audit-policy.md`.
   - Update `playwright.config.ts` (`env: { ...process.env, VITE_BASE_PATH: '/' }` on `webServer`, fix "3-project matrix" comment) and `scripts/probe-playwright-server-ownership.mjs` (`Connection: close` and `unrelatedServer.closeAllConnections()`).
   - Upgrade `tests/unit/workflow-gate.spec.ts` with `validateWorkflowContract` negative controls (CI + weekly audit) and programmatic `vite.config.ts` loading.
7. **Reconcile documentation and open PR (`R-7`, Theme 4):**
   - Update `CHANGELOG.md`, `docs/design-document.md` (add missing `v0.8` row + `v0.9`), `README.md` (exact verified unit/E2E counts, handover link updated to `v3` pre-handover / `v4` post-delivery, weekly audit workflow note), and write a dated delivery log in `docs/implementation-logs/2026-12-XX_mf-maint-02-review-remediation.md`.
   - Run full verification, subpath Pages build check, and all mandatory negative controls; open one scoped PR targeting `main` and STOP for owner merge review.
8. **Post-merge acceptance and selective handover refresh (after explicit owner merge authority):**
   - Inspect integrated `main` CI run (`verify -> pages -> deploy`), verify live GitHub Pages assets (HTTP 200, SHA-256 match) plus synthetic mobile journey (`.close-btn` contrast >= 4.5:1, zero overflow on Pixel 7 and iPhone 14).
   - Close `MF-MAINT-02` in `docs/backlog.md` (v21), append `## Outcome` here and in `docs/implementation-plans/_index.md` via review PR (or final closure commit as authorised).
   - In parent repo `test-automation-portfolio` (separate root branch/PR per `XPS-01` D2): write paired handover `v4` (`session-notes/mobile-forex-automation_session-notes_v4_*.{md,html}`) and regenerate `session-notes/manifest.json`. If Q-3 is approved, prune confirmed-merged legacy topic branches as a separate ops step.

## Verification

Every check runs on Node 24 (plus compatibility checks on supported engine floors where available) with `PLAYWRIGHT_REUSE_SERVER` unset.

### Positive verification checks

- `npm ci` followed by `npm audit --audit-level=high`, `npm audit --package-lock-only`, and `npm audit --package-lock-only --omit=dev` -> all exit `0` with `0` vulnerabilities.
- `npm run verify` -> exit `0` (`tsc --noEmit`, `eslint . --max-warnings 0` covering `src/**`, `tests/e2e/**`, `tests/screenplay/**`, `tests/unit/**`, `scripts/probe-playwright-server-ownership.mjs`, full Vitest suite >= 115 tests with 0 skips, and full Playwright suite across `chromium-desktop`, `mobile-pixel`, and `mobile-iphone` with `retries: 0`).
- Subpath Pages build: `VITE_BASE_PATH=/mobile-forex-automation/ npm run build`, verify `dist/index.html` references `"/mobile-forex-automation/assets/"`, and confirm running `npm run verify` in the same shell (with `VITE_BASE_PATH` still exported) succeeds because `playwright.config.ts` pins `VITE_BASE_PATH: '/'`.
- Hosted GitHub Actions on the PR: both `CI` (`verify` pass, `pages` pass, `deploy` skipped) and `Dependency audit` (triggered by the workflow file path filter, passing with `0` advisories and uploaded JSON evidence) complete green.
- Post-merge on `main`: all three `CI` jobs (`verify -> pages -> deploy`) succeed on the exact merge SHA; live demo at `https://gbrooks1970.github.io/mobile-forex-automation/` passes synthetic Chromium (Pixel 7) and WebKit (iPhone 14) checks confirming `.close-btn` contrast >= 4.5:1 and zero horizontal overflow post-close.

### Mandatory failing negative controls

| Control target | Controlled fault injected | Expected failing result |
|---|---|---|
| `R-1` `.close-btn` contrast | Temporarily restore `color: #fff` on `.close-btn` with `#fff` background in a disposable test check | Contrast / axe-core E2E check MUST fail on contrast ratio 1.0:1 (< 4.5:1). |
| `R-2` Pixel 7 & iPhone 14 mobile overflow | Temporarily force a wide uncontained `500 px` table width on `.history` | `breakpoints.mobile.spec.ts` MUST fail on BOTH Pixel 7 and iPhone 14 because it compares `scrollWidth` against `clientWidth` and `viewportSize`, not `window.innerWidth` alone. |
| `R-3` Pure core rounding & validation | Feed `swapQuoteCents('GBP/USD', 'BUY', 1, 1, false)` (must be `-1`, `Object.is(res, -0) === false`), `quoteCentsToGbpPence(100_000, 193_750, 3)` (3-decimal JPY scale), and `validateOpen` / `validateClose` with `stopLossPts: -100`, `takeProfitPts: NaN`, `closedAtMs: NaN` | Every invalid input MUST produce non-empty violations; reverting the guards fails the new unit tests. |
| `R-4` Accessibility guards | Inject `aria-live="polite"` back on a watchlist price cell or restore empty `<th scope="col"></th>` | Unit markup tests and accessibility E2E gate MUST fail. |
| `R-5` / Theme 2 workflow-gate validator | Feed `validateWorkflowContract` mutated YAML fixtures containing (a) `if: always()` on `pages` or `deploy`, (b) `cancel-in-progress: true` on `main`, (c) tag-pinned `actions/checkout@v7`, and (d) `pages: write` inside `dependency-audit.yml` | Every mutated fixture MUST be rejected by `tests/unit/workflow-gate.spec.ts`. |
| `R-6` Preview server ownership probe | Bind an unrelated loopback listener on port `4173` (executed automatically by `npm run test:server-ownership`) | Canonical Playwright MUST fail non-zero with `"already used"` rather than silently testing the foreign responder, and the probe closes cleanly without hanging. |
| `R-8` Tampered `localStorage` & storage failure | Seed `mfx.profile.v1` with `userId: '"><img src=x>'` or throwing `KeyValueStore` methods | `loadProfile` MUST return `null` on tampered `userId` and recover without throwing on storage errors; `positions.ts` / `history.ts` MUST escape any special characters in attributes. |

## Delivery

- **Target repository (`mobile-forex-automation`):** One topic branch `maint/mf-maint-02-review-remediation` branched from `origin/main` (`7303f8d`) and one consolidated pull request (per `XPS-01` D1), structured in clean scoped commits (approval + plan/index/backlog commit first; core + validation; UI + CSS + a11y; tests + Screenplay + lint; CI + weekly audit + probe; docs reconciliation).
- **Parent support repository (`test-automation-portfolio`):** After `MF-MAINT-02` merges and live Pages acceptance completes, one separate root branch/PR adding paired handover `v4` (`session-notes/mobile-forex-automation_session-notes_v4_*.{md,html}`) and regenerating `session-notes/manifest.json` per `XPS-01` D2.
- **Merge authority:** Owner (`Gary Brooks`) reviews and explicitly authorises every merge separately. No autonomous merges.

## Rollback

- **Before merge:** Close or withdraw the PR and delete the topic branch `maint/mf-maint-02-review-remediation`; `main` (`7303f8d`) and the live Pages deployment remain untouched.
- **After merge:** Open a reviewed revert PR (`git revert -m 1 <merge-sha>`) or revert an isolated commit (for example, the optional `@axe-core/playwright` dev-dependency commit or CSS commit) independently while preserving audit integrity. Re-run `npm run verify`, `npm audit --audit-level=high`, and `main` CI (`verify -> pages -> deploy`), then verify which SHA is live on GitHub Pages. Never bypass the dependency audit or server-ownership gate to republish.

## Decisions put to the owner

Please review `MF-MAINT-02 v1` and confirm the three scoped design choices below alongside overall plan approval:

  - **Approval of `MF-MAINT-02 v1` scope:** Approve reopening `mobile-forex-automation` for one consolidated Tranche 1 maintenance PR covering `R-1` to `R-8` and the weekly dependency-audit workflow (`XPS-01` D6), with separate merge authority retained by the owner?
  - **Q-1 (`GBP/JPY` conversion fidelity in `R-3`):** Keep the documented MVP `GBP/USD` approximation in `feed.ts` with scale-explicit `quoteCentsToGbpPence(rateDecimals)` and explicit magnitude caveat in `docs/design-document.md` section 5.3 (recommended), OR derive a synthetic `GBP/JPY` cross-rate in `feed.ts` and update `Portfolio` + `jpy-sell.spec.ts`?
  - **Q-2 (Automated accessibility gate in `R-1` / `R-4`):** Promote `@axe-core/playwright` (`^4.14.1`, MPL-2.0, `devDependencies` only, zero runtime dependencies preserved) into `npm run verify` covering desktop and mobile states (recommended), OR use zero-new-dependency built-in contrast and semantic DOM assertions only?
  - **Q-3 (Optional stale branch cleanup in `R-7`):** After verifying merged PR status on GitHub, prune the stale local/remote `worklist/*`, `codex/*`, `fix/override-nanoid-audit-advisory`, and `review/mobile-forex-automation-codex-v1` branches as a separate post-merge ops step (recommended), OR leave historical refs untouched?

| Decision | Options | Recommended | Owner's answer |
|---|---|---|---|
| **Plan approval (`MF-MAINT-02 v1`)** | (a) Approve `MF-MAINT-02 v1` as proposed; (b) Revise scope or design; (c) Decline / defer. | **(a)** Approve `MF-MAINT-02 v1` (single consolidated Tranche 1 PR under `XPS-01` D1/D2/D6). | **(a)** Approved by Gary Brooks on 2026-12-16 |
| **Q-1 - `GBP/JPY` conversion fidelity (`R-3`)** | (a) Keep documented MVP `GBP/USD` feed approximation + add `rateDecimals` to `quoteCentsToGbpPence` + document exact ~155x `USD/JPY` caveat; (b) Derive synthetic `GBP/JPY` cross-rate in `feed.ts` and update `Portfolio` + `jpy-sell.spec.ts`. | **(a)** Keeps MVP feed behaviour stable and deterministic while fixing the silent 100x API trap in `quoteCentsToGbpPence`. | **(a)** Approved on 2026-12-16 |
| **Q-2 - `@axe-core/playwright` gate (`R-1`, `R-4`)** | (a) Add `@axe-core/playwright` (`^4.14.1`, `devDependencies` only) to `npm run verify` for login, open-position, and closed-history states; (b) Built-in Playwright contrast + DOM/ARIA checks only (no new dev dependency). | **(a)** Matches sibling portfolio showcases (`markdown-renderer`, `energy-supplier-portal-automation`) and prevents future WCAG regressions across both engines. | **(a)** Approved on 2026-12-16 |
| **Q-3 - Stale merged topic-branch pruning (`R-7`)** | (a) Prune confirmed-merged `worklist/*`, `codex/*`, and legacy refs after verifying PR merge state; (b) Leave existing branches in place. | **(a)** Clean repo hygiene as a separate verified ops step after `MF-MAINT-02` merges. | **(a)** Approved on 2026-12-16 (post-merge ops step only) |

## Owner authorisation

Approved on 16 December 2026 by project owner Gary Brooks for `MF-MAINT-02 v1` under umbrella plan `XPS-01 v1` (Tranche 1).

> Approve REVIEWS-INDEX-RULE v1 and all 7 Tranche 1 child plans

  - **Scope:** Full `MF-MAINT-02 v1` scope (`R-1` to `R-8`, Section D reconciliation, and weekly `dependency-audit.yml` per `XPS-01` D6) in one consolidated pull request targeting `main`.
  - **Approved local choices:** `Q-1` Option (a), `Q-2` Option (a) (`@axe-core/playwright@^4.14.1` in `devDependencies` only, keeping `npm audit` at zero vulnerabilities across all severities), and `Q-3` Option (a) (stale merged branch pruning deferred to a separate post-merge ops step).
  - **Merge authority:** Owner (`Gary Brooks`) retains explicit merge authority. Open the pull request for review and never merge autonomously.

## Outcome

Delivered and verified on 2026-12-21:

  - **Merged PR:** [PR #46](https://github.com/GBrooks1970/mobile-forex-automation/pull/46) merged to `main` by owner Gary Brooks at `e7dfbab02174c6e1bdbf5159555046a34731b265` (`e7dfbab`).
  - **Exact-merge `main` CI and Pages:** Run [`50840707684`](https://github.com/GBrooks1970/mobile-forex-automation/actions/runs/50840707684) passed (`verify`, `pages`, `deploy` all `success`); live demo `https://gbrooks1970.github.io/mobile-forex-automation/` returned HTTP `200`.
  - **Verification counts:** `140` Vitest unit tests + `36` Playwright executions (including `9` `@axe-core/playwright` WCAG 2.0/2.1/2.2 A & AA scans across desktop Chromium, Pixel 7 Chromium and iPhone 14 WebKit); `0` `npm audit` vulnerabilities; weekly `.github/workflows/dependency-audit.yml` active.
  - **Post-merge housekeeping (`Q-3 (a)`):** Pruned four confirmed-merged `codex/*` remote branches while leaving eleven squash-merged `worklist/*` branches untouched (`0` open PRs).
  - **Delivery records:** [`docs/implementation-logs/2026-12-16_mf-maint-02-review-remediation.md`](../implementation-logs/2026-12-16_mf-maint-02-review-remediation.md) and paired portfolio handover `v4` in `test-automation-portfolio/session-notes/`.
