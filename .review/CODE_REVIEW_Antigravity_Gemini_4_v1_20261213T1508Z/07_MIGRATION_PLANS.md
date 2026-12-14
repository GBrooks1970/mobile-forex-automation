# Migration Plans

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Annex - Metrics ->](ANNEX/METRICS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)

## 1. Single Source of Truth for Features and Test Helpers

Although `mobile-forex-automation` deliberately uses TypeScript Playwright specs instead of Gherkin `.feature` files, consolidating duplicated E2E glue, extending Screenplay consistently, and closing UI/accessibility blind spots will make the test suite a single, coherent specification of product behaviour:

- **Phase 1 - Consolidate duplicated login glue:** Replace the 7 separate `login(page)` definitions across `tests/e2e/*.spec.ts` and `tests/e2e/mobile/breakpoints.mobile.spec.ts` with one shared helper (or parameterise `Login` in [tests/screenplay/tasks.ts](../../tests/screenplay/tasks.ts) for click vs tap interaction mode) while keeping geometry-only breakpoint tests concise.
- **Phase 2 - Make Screenplay tasks composable and trace-visible:** Fix `ClosePosition` ([tests/screenplay/tasks.ts](../../tests/screenplay/tasks.ts) (line 94)) to assert `position-${this.tradeId}` hidden instead of `positions-empty` visible, wire `Actor.attemptsTo` / `Actor.asks` in [tests/screenplay/core.ts](../../tests/screenplay/core.ts) to Playwright `test.step(...)` using `toString()`, and exercise `PlaceMarketOrder.sell` in a mobile or multi-position journey.
- **Phase 3 - Eliminate test-helper duplication and DOM-click workarounds:** Have [tests/support/prices.ts](../../tests/support/prices.ts) delegate `gbp()` to integer-only `formatGbpPence` (or unit-test `parsePricePts` directly for malformed inputs), and add a `data-rate` attribute on closed history rows so [tests/e2e/jpy-sell.spec.ts](../../tests/e2e/jpy-sell.spec.ts) (line 56) can use genuine user-level Playwright `click()` instead of `close.click()` inside `evaluate(...)`.
- **Phase 4 - Unify responsive and accessibility verification across all states:** Extend [tests/e2e/mobile/breakpoints.mobile.spec.ts](../../tests/e2e/mobile/breakpoints.mobile.spec.ts) to verify overflow (`scrollWidth <= clientWidth`), non-truncation of numeric cells, and `@axe-core/playwright` WCAG A/AA checks across login, open-position, and closed-history states (preventing R-1, R-2, and R-4 from recurring).
- **Phase 5 - Extend Playwright lint rules to Screenplay:** Include `tests/screenplay/**/*.ts` in [eslint.config.mjs](../../eslint.config.mjs) (line 36) so anti-patterns such as raw `waitForTimeout` or unsafe assertions are caught inside Tasks and Questions as well as specs.
- **Phase 6 - Reconcile canonical documentation and handover:** Align [docs/backlog.md](../../docs/backlog.md), [CHANGELOG.md](../../CHANGELOG.md), [docs/design-document.md](../../docs/design-document.md), and [README.md](../../README.md) with the remediated counts and publish handover `v4`.

## 2. Docker Compose for Local Development

N/A - `mobile-forex-automation` is a static, zero-runtime-dependency Vite web application with no backend API, database, message broker, or external containerised service; `npm run dev` and `npm run verify` run fast and reproducibly directly on Node 20.19+ / 22.13+ / 24+ without Docker. If Playwright visual-regression screenshot baselines are later adopted (backlog potential next step), a thin optional Playwright Docker image run (`mcr.microsoft.com/playwright`) could be added solely for Linux font-rendering parity during baseline regeneration without introducing a permanent Compose stack.

## 3. GitHub Actions / Workflow Hardening Plan

**Current status:** [.github/workflows/ci.yml](../../.github/workflows/ci.yml) is already a well-engineered single-graph pipeline (`verify -> pages -> deploy`) running on Node 24 (`ubuntu-latest`) with `npm ci`, `npm audit --audit-level=high`, Chromium + WebKit installation, `npm run verify`, subpath `VITE_BASE_PATH` build verification on PRs, failure-only Playwright HTML report upload, and deployment-only `pages: write` / `id-token: write` permissions on `main`. The last three `main` runs (`48983311015`, `48981625831`, `48742366470`) all completed green.

Targeted hardening plan:

- **Protect in-flight `main` Pages deployments from cancellation (R-6):** Change workflow-level `cancel-in-progress: true` ([.github/workflows/ci.yml](../../.github/workflows/ci.yml) (line 14)) to `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`, or give the `deploy` job its own `concurrency` group with `cancel-in-progress: false`.
- **Pin GitHub Actions to commit SHAs (R-6):** Replace mutable major tags (`@v7`, `@v6`, `@v5`) across all six `uses:` directives with full 40-character commit SHAs plus trailing version comments for reproducible supply-chain integrity.
- **Add optional Playwright browser caching:** Cache `~/.cache/ms-playwright` keyed on runner OS and the locked `@playwright/test` version in `package-lock.json` (installing only OS deps via `npx playwright install-deps chromium webkit` on cache hit) to trim CI run time from ~2m without reducing fidelity.
- **Add a scheduled weekly dependency-audit trigger:** Because npm advisories change independently of code commits (as proven by both `CODEX-01` and `MF-MAINT-01`), add a weekly `schedule:` cron trigger running `npm ci` + `npm audit --audit-level=high` (or Dependabot alerts) so audit drift is detected proactively rather than blocking an unrelated PR.
- **Strengthen the workflow-gate contract test (R-5):** Upgrade [tests/unit/workflow-gate.spec.ts](../../tests/unit/workflow-gate.spec.ts) to verify `pages` and `deploy` carry no `if: always()` / `if: failure()` bypasses, verify `cancel-in-progress` protects `main` deployments, and import [vite.config.ts](../../vite.config.ts) programmatically instead of matching raw source text.
- **Gate accessibility and mobile post-close checks inside `npm run verify`:** Fold the repaired mobile overflow/truncation assertions (R-2) and an axe-core contrast/ARIA check (R-1, R-4) into the existing `test:e2e` step so every PR and `main` deploy automatically blocks visual/a11y regressions.

---

[<- Previous: Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Annex - Metrics ->](ANNEX/METRICS.md)
