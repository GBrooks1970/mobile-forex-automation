<!--
  AUDIENCE: Engineers and AI agents maintaining this project.
  PURPOSE:  Single source of truth for outstanding work, risks, and planning.
  LOCATION: docs/backlog.md
-->

# Mobile Forex Automation — Backlog

**Version:** 21 — MF-MAINT-02 closed (PR #46, `e7dfbab`, 2026-12-21); zero open maintenance items.
**Last Updated:** 2026-12-21
**Based on:** `docs/design-document.md` v0.9 and the Mobile Forex Trading App PRS in
`project-specs/`. Approach fixed by `docs/adr/ADR-0001-approach.md` (web + Playwright emulation);
state lifetime fixed by `docs/adr/ADR-0002-profile-only-persistence.md`.

This backlog is the project's **source of truth** for item status. The vertical slice + automation
are broken into MF-01…MF-14, ordered by phase (build the SUT → automate → ship); TRIAGE-01…06 are
the first code-review remediation cycle. Phase 6 tracks the bounded follow-on work derived from the
merged Codex review v1. Registry onboarding, the first handover, and the public landing card remain
merged and verified.

**Priority Scoring System:**
- **Score = Value (0–10) + Breakage/Blocking (0–10) + Effort-inverse/Enablement (0–10)**
- **HIGH (20–30) / MEDIUM (10–19) / LOW (0–9)** — here used mainly for *ordering within the phases*.

---

## Active maintenance

Open items: **0**. See [completed maintenance](#completed-maintenance).

## Completed maintenance

### MF-MAINT-02 · Review remediation, mobile UI repair, and CI hardening

  - **Closed 21 December 2026.** The [approved plan](implementation-plans/2026-12-14_mf-maint-02-review-remediation-and-hardening.md#outcome)
    (`XPS-01 v1`, Tranche 1; `Q-1(a)`, `Q-2(a)`, `Q-3(a)`) reached `main` in
    [PR #46](https://github.com/GBrooks1970/mobile-forex-automation/pull/46) at `e7dfbab`,
    remediating all eight findings (`R-1` to `R-8`) from the merged
    [Antigravity Gemini 4 v1 code review](../.review/CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z/01_EXECUTIVE_SUMMARY.md),
    adding `@axe-core/playwright` WCAG gating (`9` scans across desktop Chromium, Pixel 7 Chromium
    and iPhone 14 WebKit), and adding weekly `.github/workflows/dependency-audit.yml` (`XPS-01` D6).
  - **Acceptance.** Exact-merge `main` CI run [`50840707684`](https://github.com/GBrooks1970/mobile-forex-automation/actions/runs/50840707684)
    passed (`140` Vitest + `36` Playwright executions, `0` `npm audit` vulnerabilities); live Pages
    returned HTTP `200`; four confirmed-merged `codex/*` remote branches were pruned (`Q-3(a)`).
    See the [delivery record](implementation-logs/2026-12-16_mf-maint-02-review-remediation.md).

### LIFECYCLE-P7-B3 · Mobile Forex development workflow

  - **Closed 12 December 2026.** The [approved workflow plan](implementation-plans/2026-12-11_lifecycle-p7-b3-workflow.md#outcome)
    reached main in [PR #43](https://github.com/GBrooks1970/mobile-forex-automation/pull/43)
    at `a1b7075` (delivery evidence recorded in [PR #44](https://github.com/GBrooks1970/mobile-forex-automation/pull/44) at `650f7e4`).
  - **Acceptance.** Added the standalone `README.md#development-workflow` guide and
    `docs/templates/implementation-plan.template.md`; main CI passed (`verify -> pages -> deploy`),
    and live Pixel 7 Chromium and iPhone 14 WebKit checks matched the deployed Pages artefact.

### MF-MAINT-01 · Restore the dependency audit

  - **Closed 11 December 2026.** The [approved repair](implementation-plans/2026-12-10_mf-maint-01-dependency-repair.md#outcome)
    reached main in [PR #41](https://github.com/GBrooks1970/mobile-forex-automation/pull/41)
    at `611c356`. The full audit fell from 15 affected entries to zero.
    The production audit returned zero.
  - **Acceptance.** Main CI passed. Pages deployed the merge and both
    browser engines completed the live synthetic login. See the
    [delivery record](implementation-logs/2026-12-11_mobile-forex-dependency-delivery.md).

## Delivery History (completed roadmap)

The build, automation, CI, public-demo, and portfolio-onboarding outcomes are complete. The items
below retain the delivery history; there is no outstanding roadmap work.

### Phase 1 — Build the SUT (minimal vertical slice)
- **MF-01 — Scaffold: Vite + TypeScript + CI skeleton.** ✅ **DONE 2026-07-08** (PR #1): app shell
  with stable testids; `npm run verify` = tsc strict + Vitest unit lane + Playwright e2e against the
  **built** app (`vite preview`); CI Node 24 (checkout/setup-node@v5, timeout, concurrency,
  least-privilege token, failure-only report upload). Local + CI verify green; audit 0.
- **MF-02 — Pure P&L + validation core.** ✅ **DONE 2026-07-08** (PR #1): integer money scheme
  (points / lots2 / pence); PRS oracle pinned (62.0 pips / +£246.78 / £2.50 commission); swap incl.
  triple-Wednesday + same-day zero; strict SL/TP validation; edge-only formatting. 28 unit tests.
- **MF-03 — Deterministic seeded mock feed.** ✅ **DONE 2026-07-08** (PR #2): `createFeed(seed)`,
  per-pair PRNG streams (polling-order independent), positive-integer prices over long walks,
  `parseSeed` for the `?seed=` test mode, GBP/USD-based conversion rate (MVP simplification noted
  in design §5.3). 12 further unit tests → 40 total.
- **MF-04 — Login + demo profile.** ✅ **DONE 2026-07-08** (PR #3): email/password login (light
  demo validation) → deterministic userId + £10,000 demo profile (integer pence), injected-storage
  persistence surviving reload, sign-out; FR-1 e2e journeys + session unit tests.
- **MF-05 — Watchlist + tick flashes.** ✅ **DONE 2026-07-09** (PR #4): 5 MVP pairs, green/red
  flash on tick direction; a single ticker owns tick timing (one tick per pair per interval, so
  per-pair seq == intervals elapsed); rows carry `data-seq`/`data-direction` so the E2E **replays
  the seeded feed and predicts the exact on-screen price** at any observed seq. 3 ticker unit tests
  + 4 e2e (5 pairs shown, deterministic-replay price match, flash colour==direction, sign-out stops).
- **MF-06 — Order panel + open position + live floating P&L.** ✅ **DONE 2026-07-09** (PR #5):
  `Portfolio` app-state (deterministic trade ids, no RNG); market Buy/Sell at the live feed price
  creates an `open_trades` position validated per PRS rules; open positions panel shows entry, live
  price, and floating (unrealised gross) P&L; equity readout = balance + total floating P&L.
  **MVP money model** (design doc): open doesn't touch cash (paper trading, no margin), realised net
  P&L applies on close (MF-07); MVP closes same-day so swap=0 in the UI. e2e replays the seed to
  predict the exact floating P&L shown. 58 unit + 11 e2e.
- **MF-07 — Close position → P&L → history.** ✅ **DONE 2026-07-09** (PR #6): `Portfolio.close`
  computes realised **net** P&L (gross − commission, swap 0 same-day), writes a **frozen** immutable
  `trade_history` row (deterministic `-hNNNN` id, `MANUAL` reason), applies net to the **cash
  balance** (the PRS "balance updates on closure"). Close button per position; trade-history panel.
  e2e predicts net + new balance from the **app-recorded** entry/exit (race-free). PRS oracle close:
  gross +£246.78 − £2.50 = **net £244.28**. 64 unit + 13 e2e.
- **MF-08 — Responsive/adaptive layout.** ✅ **DONE 2026-07-10** (PR #7): pure `layoutFor(width)`
  (mobile <600 / tablet 600–1024 / desktop >1024, PRS §2.2); CSS grid workspace — single column on
  mobile, watchlist-sidebar + main-dock split on desktop; `data-layout` reflects the breakpoint;
  resize listener with cleanup. e2e asserts **actual geometry** (bounding boxes: mobile stacks,
  desktop side-by-side) + live reflow across breakpoints. **Phase 1 COMPLETE.** 66 unit + 16 e2e.

### Phase 2 — Unit / logic tests (the cheap oracle)
- **MF-09 — Unit boundary sweep.** ✅ **DONE 2026-07-10** (PR #8): ISTQB boundary-value +
  equivalence-partition sweep over the pure core (quote-cents identity, JPY conventions, half-away
  rounding both signs, commission scaling, swap accumulation/triple-Wednesday/JPY branch, and
  parametrised validation tables for volume / SL-TP-on-entry / timestamp / exit-price). **Caught a
  real bug:** `grossPnlQuoteCents` used a ×10 JPY factor instead of ×100 (inconsistent with the swap
  branch) — off by 10× for USD/JPY P&L, a pair the app trades; fixed in `src/core/pnl.ts`. 90 unit
  + 16 e2e. **Phase 2 complete.**

### Phase 3 — Mobile E2E suite (the deliverable)
- **MF-10 — E2E journeys (mobile emulation).** ✅ **DONE 2026-07-10** (PR #9): Playwright device
  projects — **Pixel 7 (Chromium/Android)** + **iPhone 14 (WebKit/iOS)**, real mobile viewports with
  `hasTouch`; `tests/e2e/mobile/**` routed to them (desktop specs `testIgnore` the dir). Full
  lifecycle by **`tap()`** (touch): login → watchlist → buy → close → history → balance, race-free
  deterministic; asserts the touch/mobile-viewport context. CI installs chromium+webkit. **Caught +
  fixed a real mobile flakiness bug:** the Close button jittered each tick (row reflow as P&L text
  width changed) → `table-layout: fixed`. 90 unit + 22 e2e (14 desktop + 4×2 mobile), flake-free ×4.
- **MF-11 — E2E responsive breakpoints (on device).** ✅ **DONE 2026-07-10** (PR #10): responsive
  layout verified on the **real** Pixel/iPhone device viewports (not a resized desktop) — portrait
  sub-600 viewport selects the mobile layout; panes stack single-pane (geometry); **no horizontal
  overflow** with a position on screen (mobile hygiene). Desktop-split half stays in
  `responsive.spec.ts`. 90 unit + 28 e2e. **Phase 3 core E2E complete**; MF-12 subsequently added
  the Screenplay layer.
- **MF-12 — Screenplay layer for the mobile E2E.** ✅ **DONE 2026-07-13** (PR #11; design Q2
  resolved = yes, user-confirmed): hand-rolled, framework-free layer in the portfolio's house style
  under `tests/screenplay/` — `Actor.named('Ada').whoCan(BrowseTheWeb.using(page))` attempts
  touch-first Tasks (`Login`, `PlaceMarketOrder`, `WaitUntilPriceMoves`, `ClosePosition`) and asks
  Questions (`TheAccountBalance`, `TheOpenPositionId`, `TheRecordedPrices/NetPnl`,
  `TheWorkspaceLayout`). Mobile journeys spec rewritten in Screenplay form with **identical
  deterministic assertions**; breakpoints spec stays plain (geometry-heavy, no business language).
  Lesson: ability lookup typed structurally (`prototype`+`name`) so private-constructor classes
  work. 90 unit + 28 e2e. **Phase 3 complete.**

### Phase 4 — Ship
- **MF-13 — CI gate + Pages demo.** ✅ **DONE 2026-07-14** (PR #13): Node 24 CI remains green
  (strict typecheck + 90 unit + 28 E2E executions); Vite derives the project Pages base path; a
  least-privilege workflow validates artifacts on PRs and deploys only from `main`. The first Pages
  deployment succeeded and the public [live demo](https://gbrooks1970.github.io/mobile-forex-automation/)
  passed an HTTP 200 + login → order → price move → close → history → balance smoke journey with
  zero console/page errors.
- **MF-14 — Handover v1 + registry row + landing-page card.** ✅ **DONE 2026-07-14:** registered by
  [`portfolio-prompts` PR #32](https://github.com/NeoCognitus70/portfolio-prompts/pull/32) as an
  `orchestration_target: true` project, making eight fan-out targets; published the first
  [versioned handover](https://github.com/GBrooks1970/test-automation-portfolio/blob/main/session-notes/mobile-forex-automation_session-notes_v1_20260714T0629Z.md)
  through parent-repository PR #5; and added the repository, live-demo, and CI links to the public
  [portfolio landing page](https://gbrooks1970.github.io/portfolio/) through portfolio PR #1. The
  deployed page was verified against merge `1fb2ddf`.

### Phase 5 — Code review remediation (`.review/CODE_REVIEW_FABLE_v1_20260718T0608Z/`)
- **TRIAGE-01 — Escape non-literal `innerHTML` interpolations.** ✅ **DONE 2026-07-19** (PR #18):
  `escapeHtml()` helper added, used at both non-literal interpolation sites (signed-in email, login
  error messages); e2e regression proves a crafted `<b>x</b>@x.co` email renders as literal text.
  Review R-1 (MEDIUM). 90 unit + 29 e2e.
- **TRIAGE-02 — Pair-aware price parser; dedupe `toPts`/`gbp` test helpers.** ✅ **DONE 2026-07-19**
  (PR #19): `tests/support/prices.ts` added (`parsePricePts` — exact integer inverse of
  `formatPricePts`, pair-aware via `pointDecimals`; `gbp`); replaces three duplicated hard-coded
  5-decimal `toPts` definitions (latent JPY-pair bug) and two duplicated `gbp()` formatters;
  `TheRecordedPrices` now takes a `pair` param. Review R-2 (MEDIUM). 90 unit + 29 e2e.
- **TRIAGE-03 — Flat-config ESLint (type-checked) + `eslint-plugin-playwright`.** ✅ **DONE
  2026-07-19** (PR #20): `eslint.config.mjs` (type-checked rules for `src/**`+`tests/**`, plain
  recommended for root `*.config.ts` files, Playwright plugin for `tests/e2e/**`); `lint` script
  (`--max-warnings 0`) folded into `verify` and CI. Fixed 3 real findings the new gate surfaced;
  added 2 scoped, justified suppressions rather than blanket rule-offs. Review R-3 (MEDIUM).
- **TRIAGE-04 — Align CI/Pages action majors; add `npm audit` to CI.** ✅ **DONE 2026-07-19**
  (PR #21): `ci.yml` bumped `actions/checkout`/`actions/setup-node` to match `pages.yml`'s
  already-proven `@v7`/`@v6`; new "Audit dependencies" step (`npm audit --audit-level=high`, 0
  vulnerabilities). Review R-4 (LOW).
- **TRIAGE-05 — State the E2E-vs-unit oracle distinction.** ✅ **DONE 2026-07-19** (PR #22):
  docs-only; one sentence added to README.md's Test evidence section and design-document.md §8.
  Review R-5 (LOW).
- **TRIAGE-06 — Dedupe `appVersion`; preserve typed email; `fullyParallel` comment; prune stale
  branches.** ✅ **DONE 2026-07-19** (PR #23): `appVersion` now imported from `package.json`
  (single source of truth); `renderLogin` preserves the typed email on a validation error (new e2e
  regression); `fullyParallel: false` documented; 5 stale merged remote branches pruned. Review R-6
  (LOW, 4 of 5 sub-items — the "newer tool majors available" sub-item was dropped as non-actionable
  at triage time). **Phase 5 complete — review worklist 6/6.**

### Phase 6 — Codex review v1 remediation (`.review/CODE_REVIEW_CODEX_v1_20260724T0026Z/`)

- **CODEX-01 — Restore the dependency-audit gate after PR #25.** ✅ **DONE 2026-07-27:** refreshed
  the lockfile without a forced or breaking upgrade. Transitive `brace-expansion` moved from 5.0.7
  to 5.0.8 and `postcss` from 8.5.16 to 8.5.23, clearing GHSA-mh99-v99m-4gvg and
  GHSA-r28c-9q8g-f849; npm also selected the patched `nanoid` 3.3.16. The audit reports 0
  vulnerabilities at HIGH/CRITICAL, and the canonical `npm run verify` gate is green.
- **CODEX-02 — Gate Pages deployment on successful verification of the exact deployed SHA.** ✅
  **DONE 2026-07-27:** verification, Pages build, and deployment now share one workflow job graph;
  `pages` needs `verify`, and `deploy` needs the successful Pages job for a `main` push. PRs still
  build and verify asset paths but cannot upload or deploy; Pages/OIDC write permissions remain on
  the deploy job only. A workflow-contract test parses the real dependency edges and proves a
  controlled verification failure skips both downstream jobs. Review R-1 (MEDIUM).
- **CODEX-03 — Make the canonical local E2E gate own its preview server.** ✅ **DONE 2026-07-27:**
  `npm run verify` now owns a fresh built-app preview unconditionally; reuse requires the explicit
  interactive-only `PLAYWRIGHT_REUSE_SERVER=1` flag. A canonical preflight binds an unrelated HTTP
  responder to port 4173 and passes only when Playwright rejects it rather than silently testing it.
  README command guidance records the boundary. Review R-2 (MEDIUM).
- **CODEX-04 — Record the profile-only persistence and reload-reset contract.** ✅ **DONE
  2026-07-27:** owner-approved ADR-0002 retains the signed-in identity while explicitly defining
  balance changes, open positions, and history as page-lifetime state that resets on reload. README
  and design wording distinguish profile persistence from durable account history and prescribe the
  concise cue that CODEX-05 now surfaces and tests. Review R-3 (MEDIUM).
- **CODEX-05 — Surface and test the approved reload-reset behaviour.** ✅ **DONE 2026-07-27:** the
  trading shell now displays the ADR-0002 reset cue. A deterministic desktop journey creates closed
  history and a changed balance, leaves another position open, reloads, then proves the same profile
  remains signed in with £10,000, no positions, and no history. Review R-3 (MEDIUM).
- **CODEX-06 — Enforce a safe business maximum for lot input.** ✅ **DONE 2026-07-27:** the shared
  `MAX_VOLUME_LOTS2` constant caps the demo at 100.00 lots across the HTML input, `parseLots2`, and
  domain validation. Boundary coverage accepts the maximum and rejects maximum + 0.01, zero,
  fractional/unsafe integer representations, and malformed input with clear UI feedback. Review R-4
  (MEDIUM).
- **CODEX-07 — Capture the watchlist replay snapshot atomically.** ✅ **DONE 2026-07-27:** the
  deterministic replay test now reads sequence, displayed price, and direction in one in-page
  `row.evaluate` snapshot before replay. The misleading torn-snapshot wording and two related lint
  suppressions are removed; the focused replay test passes 20 consecutive executions. Review R-5
  (LOW).
- **CODEX-08 — Add one desktop USD/JPY SELL lifecycle journey.** ✅ **DONE 2026-07-27:** one focused
  Chromium journey selects USD/JPY and SELL, observes three-decimal prices, closes after a seeded
  move, and verifies exact signed P&L, balance, and frozen history through the shared pair-aware
  helpers. The test remains outside `mobile/**`, so it runs once without multiplying the Pixel/iPhone
  matrix. Review R-6 (LOW).
- **CODEX-09 — Align the declared Node range with the locked toolchain.** ✅ **DONE 2026-07-27:**
  `package.json` and its lockfile now declare the shared Vite/ESLint-compatible range
  `^20.19.0 || ^22.13.0 || >=24.0.0`; README recommends the locally exercised Node 20.19 baseline
  and records Node 24 as the unchanged CI baseline. Review R-7 (LOW).
- **CODEX-10 — Reconcile current test evidence and the FR-3 money model.** ✅ **DONE 2026-07-27:**
  current README evidence now records 97 unit tests and 31 Playwright executions while dated
  historical counts remain unchanged. README and design FR-3/FR-4 now match the tested paper-trading
  model: opening creates a position without changing cash or modelling margin; realised net P&L
  changes the cash balance only on close. Review R-8 (LOW).

### Phase 7 — Gemini review v1 remediation (`.review/CODE_REVIEW_Gemini_v1_20260807T1410Z/`)

- **GEMINI-01 — Static asset hosting base path validation.** ✅ **DONE 2026-08-19:** added
  contract test in `tests/unit/workflow-gate.spec.ts` proving `vite.config.ts` configures `VITE_BASE_PATH`
  for GitHub Pages sub-path asset hosting. Review R-1 (LOW).
- **GEMINI-02 — Accessible labeling and assistive notifications on dynamic UI elements.** ✅ **DONE 2026-08-19:**
  added contextual `aria-label="Close position ${trade.tradeId} for ${trade.currencyPair}"` to position close
  buttons (`src/ui/positions.ts`) and `aria-live="polite"` + `aria-atomic="true"` to watchlist price cells
  (`src/ui/watchlist.ts`). Review R-2 (LOW).
- **GEMINI-03 — In-memory trade history display capping.** ✅ **DONE 2026-08-19:**
  introduced `MAX_DISPLAYED_HISTORY_ROWS = 50` constant in `src/ui/history.ts` to bound table DOM rendering
  cost during extended trading sessions. Review R-3 (LOW).
- **GEMINI-04 — Layout resize listener throttling.** ✅ **DONE 2026-08-19:**
  throttled `applyLayout()` window resize callbacks using `requestAnimationFrame` in `src/main.ts` to
  eliminate redundant DOM updates during desktop window dragging. Review R-4 (LOW).
- **GEMINI-05 — Explicit touch-action CSS styling for mobile emulation.** ✅ **DONE 2026-08-19:**
  added `touch-action: manipulation` and `-webkit-tap-highlight-color: transparent` to buttons, selects, and
  inputs in `src/style.css` to prevent double-tap zoom delays on touch targets. Review R-5 (LOW).

---

## Risk Summary
| Priority | Count | Status |
|---|---|---|
| **Total Outstanding** | 1 | `MF-MAINT-02` approved and open under `XPS-01 v1` |
| Resolved | 14 (MF-01…MF-14) + 6 (TRIAGE-01…06) + 10 (CODEX-01…10) + 5 (GEMINI-01…05) + 1 (MF-MAINT-01) + 1 (LIFECYCLE-P7-B3) | Roadmap, review remediation, dependency maintenance, and workflow adoption |

---

## Potential Next Steps (beyond the MVP slice)
- **Phase B (native):** add an Appium or Maestro layer against a Flutter build (ADR-0001) if a
  native-app credential is wanted.
- **Accessibility (axe-core)** and **visual-regression (Playwright baselines)** — cheap follow-ons the
  semantic markup leaves open (portfolio gaps B-4/B-5).

## Maintenance Notes
- Update the version at the top when items change status; mark completion dates on ✅ items.
- Gate is `npm run verify`; keep it green before any merge. All changes to `main` via branch + PR.
- Determinism is non-negotiable: no wall-clock/RNG without a seed (design doc NFR-1).
