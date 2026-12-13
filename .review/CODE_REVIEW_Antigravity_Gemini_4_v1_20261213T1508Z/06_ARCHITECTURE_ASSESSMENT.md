# Architecture Assessment

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Migration Plans ->](07_MIGRATION_PLANS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)

## Test Pyramid

- **Well-proportioned base:** 98 fast Vitest unit tests (running in ~5s, tests themselves in 875 ms) anchor the bottom of the pyramid, pinning financial maths, validation rules, deterministic PRNG streams, session storage, portfolio transitions, ticker cadence, lot parsing, layout breakpoints, and CI workflow-gate contracts.
- **Focused, deterministic E2E apex:** 31 Playwright executions (19 desktop Chromium, 6 Pixel 7 Chromium, 6 iPhone 14 WebKit, running in ~1m locally with `retries: 0`) cover real browser rendering, touch input, responsive reflow, reload persistence, and desktop USD/JPY SELL without inflating the mobile project matrix unnecessarily.
- **Missing middle / non-functional layer:** There are zero DOM/component tests for `src/ui/history.ts`, `src/ui/positions.ts`, or `src/ui/watchlist.ts`, and zero automated accessibility (axe-core) or visual-contrast assertions. That exact gap allowed R-1 (invisible `.close-btn` text), R-2 (closed-trade mobile overflow and open-position clipping), and R-4 (6.25 Hz `aria-live` flood) to ship while 100% of unit and E2E tests remained green.

## SOLID Principles

- **Single Responsibility Principle (SRP) - Strong (with one UI exception):** Core modules ([src/core/pnl.ts](../../src/core/pnl.ts), [src/core/validate.ts](../../src/core/validate.ts), [src/core/format.ts](../../src/core/format.ts), [src/core/feed.ts](../../src/core/feed.ts)) and app modules ([src/app/session.ts](../../src/app/session.ts), [src/app/ticker.ts](../../src/app/ticker.ts), [src/app/portfolio.ts](../../src/app/portfolio.ts)) each own one clear concern. [src/main.ts](../../src/main.ts) (243 lines) acts as composition root, HTML shell renderer, event dispatcher, and resize manager -- still manageable at current size, though splitting login/shell view rendering from wiring would improve unit testability.
- **Open/Closed Principle (OCP) - Good:** `Actor` in [tests/screenplay/core.ts](../../tests/screenplay/core.ts) is open to new `Ability`, `Task`, and `Question` classes without modifying `Actor`. Conversely, [src/core/pnl.ts](../../src/core/pnl.ts) `quoteCentsToGbpPence` hardcodes `1e5` conversion scaling, requiring modification if non-5-decimal cross-rates (such as 3-decimal `GBP/JPY`) are introduced (R-3).
- **Liskov Substitution Principle (LSP) - Good:** Every `Task` and `Question` honours its interface contract, and `KeyValueStore` ([src/app/session.ts](../../src/app/session.ts) (lines 56-60)) is cleanly substitutable between browser `localStorage` and unit-test `fakeStore()`. Note that `ClosePosition` ([tests/screenplay/tasks.ts](../../tests/screenplay/tasks.ts) (line 94)) breaks callers' postcondition expectations when more than one position is open (R-5).
- **Interface Segregation Principle (ISP) - Strong:** Minimal, purpose-built interfaces abound: `KeyValueStore` exposes only 3 methods instead of the full DOM `Storage` interface; `validateClose` accepts `Pick<OpenTrade, 'openedAtMs'>` ([src/core/validate.ts](../../src/core/validate.ts) (line 78)); `TickerHandle` exposes only `stop()`.
- **Dependency Inversion Principle (DIP) - Strong:** `session.ts` depends on `KeyValueStore`, `ticker.ts` injects `schedule`/`cancel` timer functions and depends on the `Feed` interface, `Portfolio` receives timestamps as arguments rather than calling `Date.now()`, and Screenplay Tasks/Questions depend on `BrowseTheWeb` via `actor.abilityTo(...)` rather than global browser state.

## KISS (Keep It Simple, Stupid)

- **Lean, dependency-free SUT:** Choosing vanilla TypeScript + Vite with zero runtime libraries keeps the SUT readable in a single sitting and avoids framework churn or bundle bloat.
- **Minimal Screenplay implementation:** 60 lines in [tests/screenplay/core.ts](../../tests/screenplay/core.ts) deliver the full pedagogical value of Actors, Abilities, Tasks, and Questions without heavy external framework plumbing.
- **One place where simplicity went slightly too far:** Sharing a single `.close-btn` selector inside the primary white-on-blue button rule in [src/style.css](../../src/style.css) (line 30) instead of keeping button theme styles separate from touch-action rules directly caused R-1. Similarly, skipping a responsive container on `.history` caused R-2.

## YAGNI (You Aren't Gonna Need It)

- **Generally disciplined:** Out-of-scope features from the source PRS (live feeds, charting engine, MFA, margin accounting, durable ledger persistence, native Flutter build) are explicitly excluded and justified in [docs/design-document.md](../../docs/design-document.md) and ADRs.
- **Minor unused artefacts present:**
  - `watchRowTestId` ([src/ui/watchlist.ts](../../src/ui/watchlist.ts) (lines 44-46)) is exported and unused.
  - `PlaceMarketOrder.sell` ([tests/screenplay/tasks.ts](../../tests/screenplay/tasks.ts) (lines 47-49)) is implemented and never called.
  - `Task.toString()` / `Question.toString()` ([tests/screenplay/core.ts](../../tests/screenplay/core.ts) (lines 21, 26)) carry `#actor` template strings that are never formatted or logged.
  - `CloseReason` includes `'STOP_LOSS' | 'TAKE_PROFIT'` ([src/core/types.ts](../../src/core/types.ts) (line 23)) and `OpenTrade` carries `stopLossPts`/`takeProfitPts`, though the MVP UI only ever passes `null` and `'MANUAL'` (deliberately retained for PRS schema fidelity and unit validation coverage).

## REST + OpenAPI

N/A - No HTTP/REST backend API or OpenAPI contract exists in this client-side static web demo ([docs/design-document.md](../../docs/design-document.md) (lines 233-235)).

## ISTQB Strategies

- **Equivalence Partitioning (EP) - Well applied:** Unit suites cleanly partition currency conventions (non-JPY 5-decimal vs JPY 3-decimal), trade directions (`BUY` vs `SELL`), credential validity, seed parsing (valid, absent, negative, fractional, non-numeric), and layout bands (`mobile`, `tablet`, `desktop`).
- **Boundary Value Analysis (BVA) - Strong with specific gaps:** [tests/unit/boundaries.spec.ts](../../tests/unit/boundaries.spec.ts) and [tests/unit/layout.spec.ts](../../tests/unit/layout.spec.ts) test exact boundaries (`volumeLots2` at `-1, 0, 1, 10000, 10001, MAX_SAFE_INTEGER + 1`; SL/TP at `entry - 1, entry, entry + 1`; `closedAtMs` at `openedAtMs - 1, openedAtMs, openedAtMs + 1`; `layoutFor` at `599, 600, 1024, 1025`; half-rounding at `0.4, 0.5, 0.6` both signs). Missing boundaries: negative/zero/`NaN` SL and TP in `validateOpen`, `NaN` in `validateClose`, odd small `volumeLots2` (`1`, `5`) in `swapQuoteCents` (which would have exposed R-3 immediately), and the 50/51 row boundary in `renderHistory` (R-5).
- **State Transition Testing - Covered for primary lifecycle:** Login -> authenticated shell -> open position -> live tick updates -> manual close -> trade history -> reload reset (ADR-0002) -> sign-out -> login screen are all covered across desktop and mobile specs. Missing state assertions: mobile overflow *after* transitioning from open position to closed history (R-2), and closing one of multiple concurrent open positions (R-5).
- **Decision Table / Use Case Testing - Good fit:** `validateOpen` (direction x SL/TP relation), `swapDaysChargeable` (same-day vs overnight x Wednesday rollover), and the Screenplay mobile trading journey model business rules and user stories clearly.

## Pedagogical Comments

- **High explanatory quality in core and config files:** Comments in [src/core/pnl.ts](../../src/core/pnl.ts) (deriving exact integer unit cancellations), [src/core/feed.ts](../../src/core/feed.ts) (explaining why per-pair streams prevent cross-contamination), [src/style.css](../../src/style.css) (lines 75-77: explaining why `table-layout: fixed` prevented mobile tap jitter), and [tests/screenplay/core.ts](../../tests/screenplay/core.ts) (lines 9-13: explaining structural `AbilityType<A>`) explain *why*, not merely *what*.
- **Small pockets of stale/misleading comments to clean up:** [playwright.config.ts](../../playwright.config.ts) (line 10: "4-way project matrix above"), [src/core/format.ts](../../src/core/format.ts) (line 17: `"\u00a3-1,234.56"` vs emitted `"-\u00a31,234.56"`), [tests/support/prices.ts](../../tests/support/prices.ts) (line 31: same), [index.html](../../index.html) (line 11), [src/main.ts](../../src/main.ts) (lines 21-22), [src/style.css](../../src/style.css) (line 1), and [tests/unit/meta.spec.ts](../../tests/unit/meta.spec.ts) (line 5) still describe superseded phase milestones or wrong formats (R-7).

---

[<- Previous: Recommendations](05_RECOMMENDATIONS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Migration Plans ->](07_MIGRATION_PLANS.md)
