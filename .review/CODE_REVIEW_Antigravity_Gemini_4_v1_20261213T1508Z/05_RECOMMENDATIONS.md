# Recommendations

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Architecture Assessment ->](06_ARCHITECTURE_ASSESSMENT.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)

## Recommended Refactors

- **Repair `.close-btn` cascade and extract touch-target styling (R-1, HIGH):** Remove `.close-btn` from the white-on-accent button block at [src/style.css](../../src/style.css) (line 30), place `touch-action: manipulation; -webkit-tap-highlight-color: transparent;` in a standalone interactive-controls rule, and explicitly declare `color: var(--ink);` on `.close-btn` at line 83.
- **Make Open Positions and Trade History genuinely mobile-friendly (R-2, HIGH):** On viewports `< 600px`, either wrap `.positions` and `.history` in `overflow-x: auto` containers with readable minimum column widths or render mobile stacked cards so no price, lot size, or P&L digit truncates to 44 px and closing a trade never triggers document-level horizontal overflow. Fix [tests/e2e/mobile/breakpoints.mobile.spec.ts](../../tests/e2e/mobile/breakpoints.mobile.spec.ts) (lines 44-57) to compare `scrollWidth` against `documentElement.clientWidth` (and `page.viewportSize()?.width`) in both open-position and closed-history states, plus assert zero clipping on numeric cells.
- **Eliminate float rounding and validation holes in the pure core (R-3, MEDIUM):** Refactor `swapQuoteCents` in [src/core/pnl.ts](../../src/core/pnl.ts) (lines 136-148) to integer tenths (`-5` / `+1`) divided via `divRound(..., 10)`; make `quoteCentsToGbpPence` (lines 77-85) scale-explicit so 3-decimal JPY cross-rates cannot be overstated 100x; and tighten [src/core/validate.ts](../../src/core/validate.ts) (lines 49-93) to enforce `Number.isSafeInteger(v) && v > 0` for `entryPricePts`, `exitPricePts`, non-null `stopLossPts`/`takeProfitPts`, and finite `closedAtMs`.
- **Fix watchlist live-region flood and empty table header (R-4, MEDIUM):** Remove `aria-live="polite" aria-atomic="true"` from the 5 ticking price cells in [src/ui/watchlist.ts](../../src/ui/watchlist.ts) (line 15) and replace the empty `<th scope="col"></th>` in [src/ui/positions.ts](../../src/ui/positions.ts) (line 40) with `<th scope="col"><span class="sr-only">Actions</span></th>`.
- **Harden Screenplay tasks, `history.ts` tests, and `localStorage` validation (R-5, R-8, MEDIUM/LOW):** Change `ClosePosition` ([tests/screenplay/tasks.ts](../../tests/screenplay/tasks.ts) (line 94)) to wait for `position-${this.tradeId}` to become hidden; wire `Task.toString()` into Playwright `test.step(...)`; add unit tests for [src/ui/history.ts](../../src/ui/history.ts) (`MAX_DISPLAYED_HISTORY_ROWS`) and real Vite config loading in [tests/unit/workflow-gate.spec.ts](../../tests/unit/workflow-gate.spec.ts); validate `userId` pattern (`/^demo-[0-9a-f]{8}$/`) and wrap storage access in [src/app/session.ts](../../src/app/session.ts).

## Next Steps

- **Step 1 - Triage R-1, R-2, and R-4 with the owner:** Reopen one bounded maintenance batch (or approve a scoped implementation plan in `docs/implementation-plans/`) to fix the live visual contrast failure (R-1), mobile Trade History overflow / Open Positions truncation (R-2), and watchlist screen-reader flood (R-4) before directing hiring managers to the live GitHub Pages demo.
- **Step 2 - Add an automated accessibility and visual-hygiene guard:** Introduce `@axe-core/playwright` (already noted in [docs/backlog.md](../../docs/backlog.md) (line 248)) or explicit contrast/ARIA assertions covering login, open-position, and closed-history states so colour and table-header regressions cannot pass CI silently.
- **Step 3 - Repair core domain edge cases and missing tests (R-3, R-5):** Land the integer `swapQuoteCents` fix, `validateOpen`/`validateClose` safe-integer/`NaN` guards, `history.ts` cap tests, `account-equity` E2E assertions, and `ClosePosition` multi-position fix.
- **Step 4 - Harden CI concurrency and local preview env isolation (R-6):** Scope `cancel-in-progress` in [.github/workflows/ci.yml](../../.github/workflows/ci.yml) (line 14) to pull requests only, pin GitHub Actions to commit SHAs, pin `VITE_BASE_PATH: '/'` inside [playwright.config.ts](../../playwright.config.ts) `webServer`, and call `closeAllConnections()` in [scripts/probe-playwright-server-ownership.mjs](../../scripts/probe-playwright-server-ownership.mjs).
- **Step 5 - Reconcile docs, changelog, and handover (R-7):** Update `CHANGELOG.md`, `docs/design-document.md`, `docs/backlog.md`, and `README.md` (linking a refreshed handover `v4` in the parent repository), and optionally prune merged `worklist/*` and `codex/*` branches after verifying PR merge status.

## Future Project Ideas

- **Synthetic `GBP/JPY` and `GBP/CAD` cross-rates:** Derive realistic conversion rates (`GBP/USD * USD/JPY`, `GBP/USD * USD/CAD`) in [src/core/feed.ts](../../src/core/feed.ts) once `quoteCentsToGbpPence` is scale-aware, removing the ~155x `USD/JPY` GBP overstatement while keeping determinism intact.
- **Playwright visual-regression baselines on Linux CI:** Add deterministic `?seed=` screenshot baselines for mobile portrait (Pixel 7 / iPhone 14) and desktop split layouts (currently parked in [docs/backlog.md](../../docs/backlog.md) (line 248)), which would have caught R-1 and R-2 immediately.
- **Multi-position and SL/TP UI slice:** Expose the already-validated `stopLossPts` / `takeProfitPts` inputs and multi-position lifecycle in the UI and Screenplay suite, exercising `PlaceMarketOrder.sell` and multi-trade equity/margin calculations.
- **Optional Phase B native mobile proof ([ADR-0001](../../docs/adr/ADR-0001-approach.md)):** If a native-driver portfolio credential is later prioritised, pair the same pure domain rules with a Flutter + Maestro or Appium showcase in a separate phase or sibling repository.

---

[<- Previous: Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Architecture Assessment ->](06_ARCHITECTURE_ASSESSMENT.md)
