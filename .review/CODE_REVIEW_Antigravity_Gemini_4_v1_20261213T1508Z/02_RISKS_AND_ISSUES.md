# Risks and Issues

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Project Review ->](03_PROJECT_REVIEWS/PROJECT_001_mobile-forex-automation.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)

Risks are numbered high to low priority (R-1 to R-8). Every finding is grounded in current source files at commit `650f7e4`, empirical command output, or clearly labelled inference. Conflicts with [docs/backlog.md](../../docs/backlog.md) (v19) are called out explicitly.

---

## R-1 (HIGH) - Position Close button renders invisible white text on a white background (`GEMINI-05` regression)

**Risk Description / Explanation**

Commit `4baf43c` (PR #40, Phase 7 `GEMINI-05`) added `.close-btn` to the primary button CSS rule that sets white foreground text (`color: #fff`) on a dark accent background. Later in the same stylesheet, a separate `.close-btn` rule overrides `background: #fff` without overriding `color`. Because both rules have identical specificity `(0, 1, 0)`, every open position's **Close** button now renders white text on a white background (contrast ratio 1.0:1), making the button label visually invisible on desktop and mobile.

**Evidence Outline**

- [src/style.css](../../src/style.css) (lines 30-35):
```css
/* src/style.css (lines 30-35) */
.login-pane button, .session-info button, .close-btn {
  padding: 8px 16px; font-size: 0.95rem; border: 0; border-radius: 6px;
  background: var(--accent); color: #fff; cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
```
- [src/style.css](../../src/style.css) (line 83):
```css
/* src/style.css (line 83) */
.close-btn { padding: 4px 10px; font-size: 0.8rem; border: 1px solid #c8d1da; border-radius: 6px; background: #fff; cursor: pointer; }
```
- [src/ui/positions.ts](../../src/ui/positions.ts) (line 21) renders `<button type="button" class="close-btn" ...>Close</button>`.
- Empirical verification via read-only Playwright probe against built `dist/`:
  - iPhone 14 (WebKit): `getComputedStyle(closeBtn)` returned `color: "rgb(255, 255, 255)"`, `backgroundColor: "rgb(255, 255, 255)"`, `borderColor: "rgb(200, 209, 218)"`, `text: "Close"`.
  - Pixel 7 (Chromium): identical `rgb(255, 255, 255)` foreground on `rgb(255, 255, 255)` background.
- **Backlog contradiction:** [docs/backlog.md](../../docs/backlog.md) (lines 231-233, 240) marks `GEMINI-05` complete and reports 0 open issues, and [README.md](../../README.md) (line 27, 43) claims all seven phases are delivered and verified. Because no visual or axe-core colour-contrast check runs in CI, this defect passed PR #40 and deployed to GitHub Pages.

**Impact Analysis**

- **Live demo usability failure:** Human visitors inspecting the public portfolio showcase see a blank white rectangle instead of a "Close" action on open positions, undermining portfolio credibility for hiring managers and reviewers.
- **WCAG 2.1 AA violation:** 1.0:1 text contrast violates WCAG 1.4.3 (minimum 4.5:1 for normal text), contradicting design NFR-5 ([docs/design-document.md](../../docs/design-document.md) (line 135)).

**Refactor Recommendation and Strategy**

1. Remove `.close-btn` from the `background: var(--accent); color: #fff;` rule at [src/style.css](../../src/style.css) (line 30), and move shared touch properties (`touch-action: manipulation; -webkit-tap-highlight-color: transparent;`) into a dedicated `button, input, select` utility rule.
2. Explicitly set `color: var(--ink);` on `.close-btn` at [src/style.css](../../src/style.css) (line 83) so its contrast is self-contained and resilient to cascade order.
3. Add a Playwright contrast or `@axe-core/playwright` check covering the trading shell with both an open position and a closed history row so colour regressions fail CI automatically.

---

## R-2 (HIGH) - Mobile horizontal overflow on Trade History, severe column clipping on Open Positions, and flawed Pixel 7 overflow assertion

**Risk Description / Explanation**

The mobile responsive suite claims "no horizontal overflow" on Pixel 7 and iPhone 14, yet closing even a single default `0.10`-lot trade causes the 6-column `.history` table to overflow horizontally beyond the mobile viewport on both devices. Simultaneously, the 7-column `.positions` table hides overflow only by truncating every numeric column (pair, entry, live price, P&L) into unreadably narrow `44px`-`47px` cells with ellipses. Worse, the mobile overflow test compares `document.documentElement.scrollWidth` against `window.innerWidth`, which Android/Chromium mobile emulation stretches to match overflowing content -- causing a false pass on Pixel 7 even if the closed state were tested.

**Evidence Outline**

- [src/style.css](../../src/style.css) (lines 78-80, 87-88): `.positions` sets `table-layout: fixed; width: 100%;` with `overflow: hidden; text-overflow: ellipsis;` and `width: 64px` on the last column; `.history` sets `width: 100%;` with `padding: 6px 10px;` across 6 columns and no scroll wrapper or mobile stacking rule.
- [tests/e2e/mobile/breakpoints.mobile.spec.ts](../../tests/e2e/mobile/breakpoints.mobile.spec.ts) (lines 44-57):
```typescript
// tests/e2e/mobile/breakpoints.mobile.spec.ts (lines 46-56)
  // Open a position too, so the positions table is on screen (the widest content).
  await page.getByTestId('order-volume').fill('0.10');
  await page.getByTestId('order-buy').tap();
  await expect(page.locator('[data-testid^="position-"][data-trade-id]')).toHaveCount(1);

  const overflow = await page.evaluate(() => ({
    docScroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  // Allow 1px of sub-pixel slack; anything more means content spills sideways.
  expect(overflow.docScroll).toBeLessThanOrEqual(overflow.inner + 1);
```
- Empirical verification via read-only Playwright probe against built `dist/`:
  - **Closed default `0.10`-lot trade:**
    - iPhone 14 (WebKit): `scrollWidth: 433`, `clientWidth: 390`, `innerWidth: 390`, `historyTableW: 400.97` (**+43px horizontal overflow**).
    - Pixel 7 (Chromium): `scrollWidth: 434`, `clientWidth: 412`, `visualViewport.width: 412`, `innerWidth: 434`, `historyTableW: 400.97` (**+22px horizontal overflow**, while `innerWidth` expanded to `434` so `scrollWidth <= innerWidth` would falsely pass!).
  - **Closed `100.00`-lot trade:** iPhone 14 `scrollWidth: 467` vs `clientWidth: 390` (+77px overflow; `historyTableW: 434.73`).
  - **Open position table clipping (`100.00` lots; similar for `0.10` lots):** On iPhone 14, all 7 cells clip (`"GBP/USD"` `scrollWidth: 82` in `44px`; `"1.25000"` `71` in `44px`; `"\u00a30.00"` `54` in `44px`; `"Close"` `67` in `64px`). On Pixel 7, 6 of 7 cells clip (`"GBP/USD"` `82` in `47px`; `"1.25000"` `71` in `47px`; `"Close"` `82` in `64px`).
- **Backlog contradiction:** [docs/backlog.md](../../docs/backlog.md) (lines 104-108) states MF-11 proves "no horizontal overflow with a position on screen (mobile hygiene)" and marks FR-5 complete without caveats.

**Impact Analysis**

- On a real phone or emulated mobile viewport, traders cannot read entry prices, live prices, or floating P&L in Open Positions because every column truncates to ~44-47px, and closing a trade forces horizontal page scrolling on Trade History.
- In a **mobile-web test-automation showcase**, a flawed mobile overflow assertion (`window.innerWidth` instead of `documentElement.clientWidth` / viewport width) and an unverified post-close layout weaken the suite's claim of thorough mobile-device verification.

**Refactor Recommendation and Strategy**

1. For viewports `< 600px`, either wrap `.positions` and `.history` in horizontally scrollable containers (`overflow-x: auto; max-width: 100%;`) with explicit minimum column widths (keeping the page document overflow-free while letting tables display full digits), or render stacked key-value cards on mobile (`@media (max-width: 599px)`) so every price and P&L figure is legible without scrolling or clipping.
2. Update [tests/e2e/mobile/breakpoints.mobile.spec.ts](../../tests/e2e/mobile/breakpoints.mobile.spec.ts) (lines 44-57) to:
   - Compare `document.documentElement.scrollWidth` against `document.documentElement.clientWidth` (and `page.viewportSize()?.width`), never `window.innerWidth` alone.
   - Verify overflow in BOTH the open-position state AND after closing a trade (with `.history` populated).
   - Assert that price and P&L cells are not horizontally truncated (`cell.scrollWidth <= cell.clientWidth + 1`).

---

## R-3 (MEDIUM) - Pure P&L core defects: asymmetric `Math.round` / `-0` in swap, hardcoded `1e5` JPY conversion scale, and unguarded SL/TP/timestamp validation

**Risk Description / Explanation**

The pure domain core (`src/core/`) is advertised as strictly integer-based, symmetrically half-away-from-zero rounded, and exhaustively boundary-tested. Detailed inspection revealed three genuine domain defects:

1. `swapQuoteCents` uses floating-point rates (`-0.5`, `0.1`) and `Math.round(...)` instead of integer arithmetic and `divRound(...)`. In JavaScript, `Math.round` rounds halves toward `+Infinity`, not away from zero -- returning `-0` (zero swap and a `-0` artefact) for a 0.01-lot BUY trade over 1 night, and `-2` instead of `-3` for 0.05 lots.
2. `quoteCentsToGbpPence` hardcodes a `100_000` (`1e5`) scaling factor (`quoteCents * 100_000 / gbpQuoteRatePts`). This silently assumes every conversion rate has 5 decimal places. In addition to the documented MVP simplification in `feed.ts` (which divides USD/JPY sen by `GBP/USD` ~`1.25` instead of `GBP/JPY` ~`193.75`, overstating GBP P&L by ~155x: 1 pip on 1.00 lot `USD/JPY` = 1,000 JPY = GBP 800.00 instead of ~GBP 5.16), passing a genuine 3-decimal `GBP/JPY` rate in points (`193_750`, per `types.ts`) STILL overstates GBP P&L by **100x** because the function ignores JPY's 3-decimal point scale.
3. `validateOpen` and `validateClose` do not check that non-null `stopLossPts`, `takeProfitPts`, or `closedAtMs` are positive safe integers / finite numbers, allowing negative prices, fractional points, and `NaN` to pass validation.

**Evidence Outline**

- [src/core/pnl.ts](../../src/core/pnl.ts) (lines 77-85, 136-148):
```typescript
// src/core/pnl.ts (lines 77-85)
export function quoteCentsToGbpPence(
  quoteCents: number,
  gbpQuoteRatePts: number | null,
): number {
  if (gbpQuoteRatePts === null) return quoteCents;
  if (gbpQuoteRatePts <= 0) throw new Error('conversion rate must be positive');
  // pence = cents / (ratePts / 1e5) = cents * 1e5 / ratePts, rounded.
  return divRound(quoteCents * 100_000, gbpQuoteRatePts);
}

// src/core/pnl.ts (lines 143-148)
  const days = swapDaysChargeable(nightsHeld, crossedWednesday);
  if (days === 0) return 0; // avoid a -0 artefact from rate * 0
  const rate = defaultSwapRatePoints(direction);
  const perDayCents = volumeLots2 * rate * (isJpyQuoted(pair) ? 100 : 1);
  return Math.round(perDayCents * days); // rate has 1dp; product is exact to <1 cent
```
  - For `swapQuoteCents('GBP/USD', 'BUY', 1, 1, false)`: `perDayCents = 1 * -0.5 * 1 = -0.5`, `Math.round(-0.5)` evaluates to `-0` (`Object.is(result, -0) === true`), contradicting line 144's `-0` guard comment and returning 0 instead of `-1`.
  - For `swapQuoteCents('GBP/USD', 'BUY', 5, 1, false)`: `Math.round(-2.5)` returns `-2`, whereas `swapQuoteCents('GBP/USD', 'SELL', 5, 1, false)` returns `Math.round(0.5) = 1` (asymmetric half-rounding vs `divRound`).
- [src/core/feed.ts](../../src/core/feed.ts) (lines 119-125): `gbpQuoteRatePts` returns `state('GBP/USD').pricePts` (~`125_000`) for all pairs including `USD/JPY` (producing GBP 800.00 for a 1-pip / 1,000 JPY move on 1.00 lot).
- [src/core/validate.ts](../../src/core/validate.ts) (lines 49-71, 84-93):
  - `validateOpen` checks `Number.isInteger(input.entryPricePts) && input.entryPricePts > 0` (line 49), NOT `isSafeInteger`, and never checks `Number.isSafeInteger(sl) && sl > 0` or `Number.isSafeInteger(tp) && tp > 0`.
  - Because `NaN <= entry` and `NaN >= entry` are both `false` in IEEE 754, `{ tradeDirection: 'BUY', entryPricePts: 125_000, stopLossPts: -100, takeProfitPts: NaN }` returns `[]` (valid).
  - In `validateClose` (line 88), `closedAtMs = Number.NaN` evaluates `NaN < openedAtMs` as `false` and returns `[]` (valid).

**Impact Analysis**

- Breaks two headline domain invariants claimed in [docs/design-document.md](../../docs/design-document.md) (lines 52, 124-127, 200): integer-only money arithmetic and symmetric rounding.
- If `USD/JPY` conversion is ever upgraded from the MVP `GBP/USD` approximation to a real `GBP/JPY` rate in points, `quoteCentsToGbpPence` will silently produce a 100x P&L error unless its scale is fixed first.
- If SL/TP fields are added to the UI or called via a future API, `validateOpen` will admit negative and `NaN` prices.

**Refactor Recommendation and Strategy**

1. Express swap rates as exact integer tenths of a point (`-5` for BUY, `+1` for SELL) and compute `swapQuoteCents` via `divRound(volumeLots2 * rateTenths * (isJpyQuoted(pair) ? 100 : 1) * days, 10)`, eliminating floats, `-0`, and rounding asymmetry.
2. Add an explicit rate decimal-scale parameter (or derive `10 ** pointDecimals` from the quote currency) in `quoteCentsToGbpPence`, and decide with the owner whether `feed.ts` should derive a synthetic `GBP/JPY` cross-rate (`Math.round(gbpUsd * usdJpy / 100_000)`) or keep the documented `GBP/USD` simplification with its exact magnitude caveat.
3. In [src/core/validate.ts](../../src/core/validate.ts), enforce `Number.isSafeInteger(v) && v > 0` for `entryPricePts`, `exitPricePts`, and any non-null `stopLossPts`/`takeProfitPts`, plus `Number.isSafeInteger(closedAtMs)` (or `Number.isFinite(closedAtMs)`). Add corresponding cases to [tests/unit/boundaries.spec.ts](../../tests/unit/boundaries.spec.ts).

---

## R-4 (MEDIUM) - Accessibility regression (`GEMINI-02`): `aria-live="polite"` on 5 high-frequency price cells floods screen readers, plus empty `<th>` header

**Risk Description / Explanation**

Phase 7 (`GEMINI-02`) added `aria-live="polite" aria-atomic="true"` to every watchlist price cell in order to improve accessibility. Because all 5 currency pairs update simultaneously every 800 ms, the browser emits 5 live-region change events every 0.8 seconds (6.25 announcements/second indefinitely), flooding assistive technology speech queues and rendering the application unusable with a screen reader. Additionally, the Open Positions table renders an empty `<th scope="col"></th>` header cell.

**Evidence Outline**

- [src/ui/watchlist.ts](../../src/ui/watchlist.ts) (line 15):
```html
<!-- src/ui/watchlist.ts (line 15) -->
<td class="pair-price" data-testid="watch-price-${pair}" aria-live="polite" aria-atomic="true">${price}</td>
```
- [src/app/ticker.ts](../../src/app/ticker.ts) (lines 13, 22-25): `DEFAULT_TICK_MS = 800`, invoking `MVP_PAIRS.map((pair) => feed.nextTick(pair))` and updating all 5 cells on every interval via [src/ui/watchlist.ts](../../src/ui/watchlist.ts) (lines 30-41).
- [src/ui/positions.ts](../../src/ui/positions.ts) (line 40): `<th scope="col">P&amp;L</th><th scope="col"></th>` (empty table header cell, commonly flagged by axe-core `empty-table-header` / WCAG 1.3.1).
- Neither `aria-live` nor `aria-label` added in `GEMINI-02` has any automated test assertion (`git grep -E "aria-live|aria-label" -- tests` returned zero matches).

**Impact Analysis**

- For screen-reader users (NVDA, JAWS, VoiceOver), continuous 800 ms live-region chatter across 5 cells queues faster than speech can finish, drowning out login feedback, order errors (`role="alert"`), and Close button labels.
- Undermines [docs/design-document.md](../../docs/design-document.md) NFR-5 (line 135: "Accessibility-ready -- semantic markup so an axe pass is a cheap future extension").

**Refactor Recommendation and Strategy**

1. Remove `aria-live="polite" aria-atomic="true"` from the individual price `<td>` elements in [src/ui/watchlist.ts](../../src/ui/watchlist.ts) (line 15). High-frequency financial tickers follow WAI-ARIA best practice by defaulting to `aria-live="off"` (relying on semantic table navigation rather than continuous speech) or offering an explicit user-controlled status summary.
2. Replace `<th scope="col"></th>` in [src/ui/positions.ts](../../src/ui/positions.ts) (line 40) with `<th scope="col"><span class="sr-only">Actions</span></th>` (paired with a standard visually-hidden `.sr-only` CSS rule) or a `<td></td>`.
3. Add automated accessibility tests (including `@axe-core/playwright` on login, open-position, and closed-history states) and unit assertions on the rendered semantic markup.

---

## R-5 (MEDIUM) - Untested Phase 7 behaviour, brittle workflow-gate test, unasserted `account-equity`, and Screenplay/lint coverage gaps

**Risk Description / Explanation**

Several functional behaviours and test-harness abstractions lack direct verification or exhibit structural fragility:

1. `MAX_DISPLAYED_HISTORY_ROWS = 50` (`GEMINI-03`) has zero unit or E2E tests, silently omits older rows with no UI indicator, and leaves `Portfolio.closed` unbounded in memory.
2. `requestAnimationFrame` resize throttling (`GEMINI-04`) has no unit test, and `renderShell` does not call `detachResize?.()` defensively before registering a new resize handler (unlike `stopTicker()`).
3. `tests/unit/workflow-gate.spec.ts` asserts `vite.config.ts` via literal substring matching rather than importing the config, and simulates `needs:` dependencies without checking whether a downstream job has `if: always()` or `if: failure()`.
4. `account-equity` (`data-testid="account-equity"`) is rendered and updated on every tick in `src/main.ts` yet is never asserted in any Playwright E2E test.
5. Within the Screenplay layer, `ClosePosition` breaks if more than one position is open, `Task.toString()` / `Question.toString()` are never surfaced via `test.step()`, `PlaceMarketOrder.sell` is unused, `eslint-plugin-playwright` does not lint `tests/screenplay/**`, and `login()` is duplicated 7 times across E2E specs.

**Evidence Outline**

- [src/ui/history.ts](../../src/ui/history.ts) (lines 21-29) and [src/app/portfolio.ts](../../src/app/portfolio.ts) (lines 33, 149): `MAX_DISPLAYED_HISTORY_ROWS` appears only in `src/ui/history.ts` (zero references in `tests/`).
- [src/main.ts](../../src/main.ts) (lines 106-107, 110-155): `account-equity` has zero references in `tests/`; `renderShell` calls `stopTicker()` on line 111 but omits `detachResize?.()` before line 152.
- [tests/unit/workflow-gate.spec.ts](../../tests/unit/workflow-gate.spec.ts) (lines 40-57):
```typescript
// tests/unit/workflow-gate.spec.ts (lines 53-57)
  it('configures VITE_BASE_PATH for Pages sub-path asset hosting', () => {
    const viteConfigUrl = new URL('../../vite.config.ts', import.meta.url);
    const configContent = readFileSync(viteConfigUrl, 'utf8');
    expect(configContent).toContain("base: process.env['VITE_BASE_PATH'] ?? '/'");
  });
```
- [tests/screenplay/tasks.ts](../../tests/screenplay/tasks.ts) (lines 47-49, 91-95):
```typescript
// tests/screenplay/tasks.ts (lines 91-95)
  async performAs(actor: Actor): Promise<void> {
    const { page } = actor.abilityTo(BrowseTheWeb);
    await page.getByTestId(`position-close-${this.tradeId}`).tap();
    await expect(page.getByTestId('positions-empty')).toBeVisible();
  }
```
- [tests/screenplay/core.ts](../../tests/screenplay/core.ts) (lines 19-60): `toString()` is required on `Task` and `Question`, but `Actor.attemptsTo` and `Actor.asks` never call it or wrap calls in Playwright `test.step(...)`.
- [eslint.config.mjs](../../eslint.config.mjs) (lines 35-38): `playwright.configs['flat/recommended']` applies only to `files: ['tests/e2e/**/*.ts']`, exempting `tests/screenplay/**/*.ts`.
- Duplicated `login(page)` helpers appear in [watchlist.spec.ts](../../tests/e2e/watchlist.spec.ts) (line 13), [order.spec.ts](../../tests/e2e/order.spec.ts) (line 13), [close.spec.ts](../../tests/e2e/close.spec.ts) (line 10), [jpy-sell.spec.ts](../../tests/e2e/jpy-sell.spec.ts) (line 12), [reload.spec.ts](../../tests/e2e/reload.spec.ts) (line 9), [responsive.spec.ts](../../tests/e2e/responsive.spec.ts) (line 8), and [breakpoints.mobile.spec.ts](../../tests/e2e/mobile/breakpoints.mobile.spec.ts) (line 9).
- In [tests/e2e/jpy-sell.spec.ts](../../tests/e2e/jpy-sell.spec.ts) (lines 47-58), `close.click()` is invoked inside `position.evaluate(...)` to capture `gbpUsdRate` atomically, bypassing Playwright's user-level actionability checks because the history row does not expose `data-rate`.

**Impact Analysis**

- Regressions in history capping, equity readouts, or Screenplay tasks can slip past `npm run verify`.
- Extending mobile journeys to multi-position scenarios will immediately hit the `ClosePosition` single-position assumption.
- Playwright trace and HTML reports lose the business narrative that Screenplay's `toString()` methods were written to provide.

**Refactor Recommendation and Strategy**

1. Add a unit test file for [src/ui/history.ts](../../src/ui/history.ts) verifying empty state, newest-first ordering, and `MAX_DISPLAYED_HISTORY_ROWS` capping (and show a concise "Showing latest 50 of N trades" hint when truncated).
2. Assert `account-equity` updates alongside `floating P&L` in [tests/e2e/order.spec.ts](../../tests/e2e/order.spec.ts) and settles to `account-balance` on close in [tests/e2e/close.spec.ts](../../tests/e2e/close.spec.ts).
3. Update `ClosePosition` ([tests/screenplay/tasks.ts](../../tests/screenplay/tasks.ts) (line 94)) to wait for `page.getByTestId(\`position-\${this.tradeId}\`)` to be hidden rather than `positions-empty` to be visible; optionally wire `Actor.attemptsTo` into Playwright `test.step(...)` using `task.toString().replace('#actor', this.name)`.
4. Extend [eslint.config.mjs](../../eslint.config.mjs) (line 36) to include `'tests/screenplay/**/*.ts'` (adjusting only test-title/expect rules that target spec files), and evaluate `vite.config.ts` directly in `workflow-gate.spec.ts` instead of matching raw text.

---

## R-6 (LOW) - CI concurrency can cancel in-progress `main` deployments, actions use mutable major tags, and `playwright.config.ts` inherits ambient `VITE_BASE_PATH`

**Risk Description / Explanation**

The unified CI workflow is structurally sound, but three operational hardening details remain:

1. Workflow-level `cancel-in-progress: true` applies to `push` on `main`, meaning rapid consecutive merges can cancel an active GitHub Pages deployment mid-flight.
2. All six GitHub Actions references use mutable major tags (`@v5`, `@v6`, `@v7`) rather than commit SHAs, and Playwright browsers are downloaded uncached on every run.
3. Locally, `playwright.config.ts` runs `npm run build && npm run preview` without explicitly setting `VITE_BASE_PATH: '/'`; an exported `VITE_BASE_PATH=/mobile-forex-automation/` from a prior local Pages check (per `README.md` line 65) will cause `vite preview` to serve a subpath while Playwright probes `http://localhost:4173/`. Additionally, `scripts/probe-playwright-server-ownership.mjs` closes its HTTP server without `closeAllConnections()` or `Connection: close`.

**Evidence Outline**

- [.github/workflows/ci.yml](../../.github/workflows/ci.yml) (lines 12-14):
```yaml
# .github/workflows/ci.yml (lines 12-14)
concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```
- [.github/workflows/ci.yml](../../.github/workflows/ci.yml) (lines 23, 26, 40, 47, 60, 63, 73, 89, 112): mutable tags `actions/checkout@v7`, `actions/setup-node@v6`, `actions/upload-artifact@v6`, `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5`; uncached `npx playwright install --with-deps chromium webkit` (line 40).
- [playwright.config.ts](../../playwright.config.ts) (lines 36-43) and [vite.config.ts](../../vite.config.ts) (line 6): `webServer` does not override `env: { VITE_BASE_PATH: '/' }` (inference from config inspection; not triggered during this review because `VITE_BASE_PATH` was unset).
- [scripts/probe-playwright-server-ownership.mjs](../../scripts/probe-playwright-server-ownership.mjs) (lines 13-16, 72-74): `unrelatedServer.close(...)` does not set `Connection: close` or call `unrelatedServer.closeAllConnections()`.

**Impact Analysis**

- Cancelling a `main` Pages deploy job can leave GitHub Pages in a failed/cancelled deployment state until manually rerun.
- Tag-pinned actions expose CI to upstream tag-repointing supply-chain risk.
- Contributors following `README.md` (line 65) to verify a subpath build before running `npm run verify` in the same shell can hit a confusing local preview failure.

**Refactor Recommendation and Strategy**

1. Change [.github/workflows/ci.yml](../../.github/workflows/ci.yml) (line 14) to `cancel-in-progress: ${{ github.event_name == 'pull_request' }}` (or add a dedicated `concurrency: { group: pages, cancel-in-progress: false }` block on the `deploy` job).
2. Pin GitHub Actions to immutable 40-character commit SHAs with trailing version comments (e.g. `# v7`), and consider caching `~/.cache/ms-playwright` keyed on the locked `@playwright/test` version.
3. Add `env: { ...process.env, VITE_BASE_PATH: '/' }` to `webServer` in [playwright.config.ts](../../playwright.config.ts) (line 36).
4. Set `'Connection': 'close'` in [scripts/probe-playwright-server-ownership.mjs](../../scripts/probe-playwright-server-ownership.mjs) (line 14) and call `unrelatedServer.closeAllConnections()` inside the `finally` block (line 72).

---

## R-7 (LOW) - Documentation, changelog, handover, and inline-comment drift (including contradictions with `docs/backlog.md`)

**Risk Description / Explanation**

Several maintained repository documents and inline comments have drifted behind the repository's actual state after Phase 7 (`GEMINI-01..05`), `MF-MAINT-01`, and `LIFECYCLE-P7-B3`:

- `CHANGELOG.md` stops at `CODEX-10` (2026-07-27) and still cites `97 unit tests`.
- `docs/design-document.md` declares `v0.8` in its header while its Document History table stops at `v0.7`, and describes only "both review-remediation cycles complete" (pre-Phase 7).
- `docs/backlog.md` (v19) has no mention of `LIFECYCLE-P7-B3` (merged 2026-12-12 in PRs #43/#44 and listed in `docs/implementation-plans/_index.md` and `README.md`).
- `README.md` still links the `v1` handover (`20260714T0629Z`) although `v3` (`20260727T1615Z`) exists in the parent `session-notes/` archive -- and `v3` itself predates Phase 7, `MF-MAINT-01`, and `LIFECYCLE-P7-B3`.
- Minor code comments and dead helpers remain stale.

**Evidence Outline**

- [CHANGELOG.md](../../CHANGELOG.md) (lines 8-60): line 27 cites `97 unit tests` (current count is 98); no entries exist for PR #39 (`nanoid` override), PR #40 (`GEMINI-01..05`), PRs #41/#42 (`MF-MAINT-01`), or PRs #43/#44 (`LIFECYCLE-P7-B3`).
- [docs/design-document.md](../../docs/design-document.md) (lines 3-10, 314-324): header says `Version: v0.8` and `both review-remediation cycles complete`, while the history table ends at `v0.7`.
- [docs/backlog.md](../../docs/backlog.md) (lines 9-10, 27-42, 237-242) vs [docs/implementation-plans/_index.md](../../docs/implementation-plans/_index.md) (line 18): `LIFECYCLE-P7-B3` is delivered in the plan index and `README.md` (line 77) but omitted from `docs/backlog.md`.
- [README.md](../../README.md) (line 30): links `mobile-forex-automation_session-notes_v1_20260714T0629Z.md` instead of the latest handover `v3`.
- Stale comments and dead exports:
  - [playwright.config.ts](../../playwright.config.ts) (line 10): refers to `"the 4-way project matrix above"` (there are 3 projects, declared below).
  - [src/core/format.ts](../../src/core/format.ts) (line 17) and [tests/support/prices.ts](../../tests/support/prices.ts) (line 31): comment says `"\u00a3-1,234.56"` (pound sign before minus) while the code emits `"-\u00a31,234.56"` (minus before pound sign).
  - [index.html](../../index.html) (line 11), [src/main.ts](../../src/main.ts) (lines 21-22), [src/style.css](../../src/style.css) (line 1), and [tests/unit/meta.spec.ts](../../tests/unit/meta.spec.ts) (line 5): future-tense Phase 1 scaffolding comments ("features land in MF-04..MF-08", "lands in MF-09").
  - [src/ui/watchlist.ts](../../src/ui/watchlist.ts) (lines 44-46): unused exported function `watchRowTestId`.
  - [.review/CODE_REVIEW_Gemini_v1_20260807T1410Z/00_CODE_REVIEW_CLAUDE_v1_20260807T1410Z.md](../../.review/CODE_REVIEW_Gemini_v1_20260807T1410Z/00_CODE_REVIEW_CLAUDE_v1_20260807T1410Z.md) (historical artefact): index filename still contains `CLAUDE` inside the `Gemini` directory and ends with a stray triple-backtick on line 32.

**Impact Analysis**

- External reviewers inspecting `CHANGELOG.md`, `README.md`, and `docs/design-document.md` see conflicting test counts (97 vs 98) and missing history for the last six merged PRs.

**Refactor Recommendation and Strategy**

1. Reconcile `CHANGELOG.md`, `docs/design-document.md`, `docs/backlog.md`, and the `README.md` handover link in a single docs-hygiene commit (or alongside the R-1/R-2 remediation PRs), and refresh the portfolio handover to `v4`.
2. Clean up the stale comments in `playwright.config.ts`, `format.ts`, `prices.ts`, `index.html`, `main.ts`, `style.css`, and `meta.spec.ts`, and remove unused `watchRowTestId`.

---

## R-8 (LOW) - Defence-in-depth: unvalidated `localStorage` `userId` flows unescaped into `innerHTML` on shared `github.io` origin, and unguarded storage / submit edge cases

**Risk Description / Explanation**

`src/main.ts` properly escapes `profile.email`, `typedEmail`, and `errorMessages` before `innerHTML` interpolation (delivered in `TRIAGE-01`). However, `loadProfile` accepts any arbitrary string for `profile.userId` from `localStorage` without checking the expected `^demo-[0-9a-f]{8}$` pattern. `Portfolio` concatenates that `userId` into `tradeId` and `historyId`, which `positions.ts` and `history.ts` interpolate unescaped into `innerHTML` attributes (`data-testid`, `data-close`, `aria-label`). Because GitHub Pages serves all user repositories under one shared origin (`https://gbrooks1970.github.io`), `localStorage` is shared across sibling pages on that host. Additionally, `localStorage` calls lack `try/catch` guards for restricted browsing modes, pressing Enter in the volume input submits the first button (`SELL`), and `closePosition` silently ignores `!outcome.ok` (e.g. on backward system-clock step).

**Evidence Outline**

- [src/app/session.ts](../../src/app/session.ts) (lines 66-84): validates `typeof (parsed as Profile).userId === 'string'` (line 74) without checking `/^demo-[0-9a-f]{8}$/` or `Number.isSafeInteger(balancePence) && balancePence >= 0`.
- [src/app/portfolio.ts](../../src/app/portfolio.ts) (lines 62-70): `nextTradeId` and `nextHistoryId` embed `this.userId` verbatim.
- [src/ui/positions.ts](../../src/ui/positions.ts) (lines 13, 18-21) and [src/ui/history.ts](../../src/ui/history.ts) (lines 11, 15-17): interpolate `${trade.tradeId}` and `${row.historyId}` unescaped into HTML attributes.
- [src/main.ts](../../src/main.ts) (lines 97, 158-163, 184, 227-230, 238):
  - `saveProfile(localStorage, ...)` / `loadProfile(localStorage)` / `clearProfile(localStorage)` do not catch storage access exceptions (`SecurityError` / `QuotaExceededError`).
  - `orderForm` submit handler (lines 158-163) casts `submitter?.value` to `TradeDirection` without runtime validation, and pressing Enter defaults to `SELL` ([src/ui/orderPanel.ts](../../src/ui/orderPanel.ts) (line 25) places `Sell` before `Buy`).
  - `closePosition` (line 230): `if (!outcome.ok) return;` suppresses failures without UI feedback.

**Impact Analysis**

- Low immediate exploitability because the demo has no real authentication, PII, or backend session tokens, but represents a real stored DOM-XSS sink across a shared `github.io` origin if `mfx.profile.v1` is written by any same-origin script.
- Restricted browser contexts that throw on `localStorage` access crash app initialisation at [src/main.ts](../../src/main.ts) (line 238).

**Refactor Recommendation and Strategy**

1. Tighten `loadProfile` in [src/app/session.ts](../../src/app/session.ts) (lines 71-80) to validate `/^demo-[0-9a-f]{8}$/.test(userId)` (or re-derive `userIdFor(email)`), validate `Number.isSafeInteger(balancePence) && balancePence > 0`, and wrap `store.getItem`/`setItem`/`removeItem` in `try/catch` (falling back to in-memory state when `localStorage` is unavailable).
2. Escape `tradeId`/`historyId` (or construct rows via DOM APIs / shared `escapeHtml` helper) in [src/ui/positions.ts](../../src/ui/positions.ts) and [src/ui/history.ts](../../src/ui/history.ts).
3. Validate `direction === 'BUY' || direction === 'SELL'` in [src/main.ts](../../src/main.ts) (line 161) and surface close errors in `order-errors` if `!outcome.ok`.

---

## Dependency, Security, and Licence Pass

- **Lockfile freshness and outdated packages:**
  - [package.json](../../package.json) declares **0 runtime dependencies**, **9 `devDependencies`**, and 1 override (`"nanoid": "^3.3.18"`, lines 34-36).
  - [package-lock.json](../../package-lock.json) was refreshed on 2026-12-10 (`MF-MAINT-01`, PR #41) to `vite@7.3.8`, `vitest@4.1.12`, `eslint@10.16.0`, `typescript-eslint@8.75.0`, `minimatch@11.0.12`, `brace-expansion@5.1.4`, `cross-spawn@7.1.2`, `source-map-js@1.3.0`, keeping `typescript@5.9.3`, `@playwright/test@1.61.1`, and `nanoid@3.3.18`.
  - No packages are abandoned. Newer versions exist on npm (`@playwright/test@1.66.0`, `eslint@10.17.0`, `eslint-plugin-playwright@2.12.2`, `@types/node@24.19.5`, plus next majors `vite@8.4.2`, `vitest@5.1.2`, `typescript@7.0.2`), none urgent while audits are clean.
  - Note: this local checkout's untracked `node_modules/` had not been re-synced with `npm ci` after PR #41 (still holding `vitest@4.1.10`, `vite@7.3.6`, `eslint@10.7.0`), whereas `package-lock.json` holds the updated pins.
- **Vulnerability audit:** Executed live on 2026-12-13:
  - `npm audit --audit-level=high`: **0 vulnerabilities** (exit 0).
  - `npm audit`: **0 vulnerabilities** (exit 0).
  - `npm audit --package-lock-only`: **0 vulnerabilities** (exit 0).
- **Secrets and unsafe-input surfaces:**
  - No committed API keys, tokens, private keys, or real credentials found (`git grep` clean; `'pw'` / `'any-password'` in specs are synthetic local demo values).
  - Email and login error `innerHTML` paths are escaped and regression-tested (`src/main.ts:53-60, 72, 78, 119`; `tests/e2e/login.spec.ts:16-29`); `localStorage` `userId` -> `tradeId` -> `innerHTML` is noted under R-8.
- **Licence:**
  - [LICENSE](../../LICENSE) (lines 1-21) declares the **MIT License** (Copyright (c) 2026 Gary Brooks), matching [package.json](../../package.json) (line 7: `"license": "MIT"`) and [README.md](../../README.md) (line 126: `[MIT](LICENSE)`).

## Recorded Questions (Unattended Review)

Because this review ran unattended, no blocking prompt stopped execution. The following owner decisions are recorded for triage:

- **Q-1 (Reopening maintenance for R-1 / R-2):** Should `mobile-forex-automation` reopen from `resting` to fix the live white-on-white `.close-btn` regression (R-1), mobile Trade History horizontal overflow / Open Positions truncation (R-2), and watchlist `aria-live` flood (R-4)?
- **Q-2 (GBP/JPY conversion fidelity in R-3):** Should `createFeed` retain the documented `GBP/USD` approximation for `USD/JPY` (~155x GBP overstatement) with scale-explicit conversion helpers, or derive a synthetic `GBP/JPY` cross-rate?
- **Q-3 (Automated accessibility gate):** Should `@axe-core/playwright` (currently parked in [docs/backlog.md](../../docs/backlog.md) (line 248)) be promoted into `npm run verify` to prevent future contrast and ARIA regressions?
- **Q-4 (Handover and branch hygiene):** After triage, should handover `v4` be authored (superseding `v3` from 2026-07-27) and the merged local/remote `worklist/*` and `codex/*` topic branches be pruned?

---

[<- Previous: Executive Summary](01_EXECUTIVE_SUMMARY.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Project Review ->](03_PROJECT_REVIEWS/PROJECT_001_mobile-forex-automation.md)
