# Code Review: Mobile Forex Automation

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T15:08Z
**Scope:** Full repository review at commit `650f7e4` (`main`) covering `src/`, `tests/`, `scripts/`, `.github/workflows/`, configuration files, and documentation against `docs/backlog.md` (v19).

## Review Metadata

- **Repository:** `mobile-forex-automation` (`GBrooks1970/mobile-forex-automation`)
- **Reviewed Commit:** `650f7e42fbca72eb688000432d3ee81da3ca38a9` (`main`)
- **Review Version:** `v1` (Antigravity Gemini 4)
- **UTC Timestamp:** `20261213T1508Z`
- **Canonical Status Source:** [docs/backlog.md](../../docs/backlog.md) (v19, last updated 2026-12-11, 0 open items)
- **Validation Gate Executed:** `npm run verify`, `npm audit --audit-level=high`, `npm audit`, `npm audit --package-lock-only`, and read-only built-app Playwright inspection on iPhone 14 (WebKit) and Pixel 7 (Chromium)

## Table of Contents

1. [Executive Summary](01_EXECUTIVE_SUMMARY.md) - High-level verdict on design quality, code quality, highlights, pedagogical value, validation results, and backlog alignment.
2. [Risks and Issues](02_RISKS_AND_ISSUES.md) - Eight prioritised risks (R-1 to R-8, HIGH to LOW) with line-level evidence, impact analysis, remediation strategies, dependency/security/licence pass, and unattended owner questions.
3. [Project Review: mobile-forex-automation](03_PROJECT_REVIEWS/PROJECT_001_mobile-forex-automation.md) - Deep single-repository assessment of architecture, Screenplay faithfulness, runtime lifecycle, synchronisation, deferred coverage, CI/CD, and documentation.
4. [Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) - Cross-cutting repository evaluation across all nine template dimensions (suite, SUT, CI, scripts, Screenplay, logging, docs, and coverage metrics).
5. [Recommendations](05_RECOMMENDATIONS.md) - Prioritised refactors, immediate next steps, and longer-term portfolio enhancements.
6. [Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) - Evaluation against the Test Pyramid, SOLID, KISS, YAGNI, REST/OpenAPI, ISTQB test design strategies, and pedagogical comments.
7. [Migration Plans](07_MIGRATION_PLANS.md) - Actionable plans for feature/helper consolidation, containerised development posture (N/A with justification), and CI/CD hardening.
8. [Annex: Metrics and Empirical Evidence](ANNEX/METRICS.md) - Complete test inventory, validation command output, lockfile vs local `node_modules` dependency audit, licence/security table, and empirical mobile geometry/contrast data.

## Structure Summary

This review follows the portfolio single-repository code-review contract (`templates/code-review.template.md`). Because `mobile-forex-automation` is a single-project repository, `03_PROJECT_REVIEWS/` contains one project review (`PROJECT_001_mobile-forex-automation.md`), and `04_CROSS_PROJECT_ANALYSIS.md` evaluates cross-cutting concerns across the SUT, test harness, CI workflow, scripts, and documentation. Non-applicable template sections keep their headings with explicit `N/A - <justification>` notes.

## Key Findings

- **R-1 (HIGH) - Invisible Close button text in production (`GEMINI-05` regression):** [src/style.css](../../src/style.css) (lines 30-35, 83) sets `color: #fff` on `.close-btn` and later overrides `background: #fff` without resetting `color`, producing white text on a white background (`rgb(255, 255, 255)` on `rgb(255, 255, 255)`, 1.0:1 contrast) on both iPhone 14 and Pixel 7. This contradicts [docs/backlog.md](../../docs/backlog.md) (lines 231-233, 240), which marks `GEMINI-05` done with 0 open issues.
- **R-2 (HIGH) - Mobile horizontal overflow on Trade History and cell clipping on Open Positions:** Closing even the default `0.10`-lot trade causes horizontal overflow on both iPhone 14 (`scrollWidth: 433` vs `clientWidth: 390`) and Pixel 7 (`scrollWidth: 434` vs `clientWidth: 412`), while `.positions` clips every cell on iPhone 14 (`44px` width for `82px` pair labels and `71px` prices). [tests/e2e/mobile/breakpoints.mobile.spec.ts](../../tests/e2e/mobile/breakpoints.mobile.spec.ts) (lines 44-57) misses both defects because it never closes a trade and compares against `window.innerWidth`, which expands to `434` on Pixel 7 Chromium.
- **R-3 (MEDIUM) - Pure P&L and validation core edge-case defects:** [src/core/pnl.ts](../../src/core/pnl.ts) (lines 77-85, 136-148) uses floating-point swap rates with asymmetric `Math.round` (returning `-0` for a 0.01-lot BUY overnight swap and `-2` instead of `-3` for 0.05 lots) and hardcodes a `1e5` conversion scale incompatible with 3-decimal JPY cross-rates. [src/core/validate.ts](../../src/core/validate.ts) (lines 56-71, 84-93) fails to reject negative, fractional, or `NaN` SL/TP inputs and `NaN` close timestamps.
- **R-4 (MEDIUM) - Screen-reader flood regression (`GEMINI-02`) and empty table header:** [src/ui/watchlist.ts](../../src/ui/watchlist.ts) (line 15) places `aria-live="polite" aria-atomic="true"` on all 5 price cells updated every 800 ms (6.25 announcements/second continuously), while [src/ui/positions.ts](../../src/ui/positions.ts) (line 40) renders an empty `<th scope="col"></th>`.
- **R-5 (MEDIUM) - Untested Phase 7 additions and Screenplay/suite gaps:** `MAX_DISPLAYED_HISTORY_ROWS` ([src/ui/history.ts](../../src/ui/history.ts) (line 21)) and `account-equity` ([src/main.ts](../../src/main.ts) (line 121)) have zero test assertions; [tests/unit/workflow-gate.spec.ts](../../tests/unit/workflow-gate.spec.ts) (lines 53-57) relies on raw source substring matching; `ClosePosition` ([tests/screenplay/tasks.ts](../../tests/screenplay/tasks.ts) (line 94)) breaks with multiple open positions; and `eslint-plugin-playwright` skips `tests/screenplay/**`.

## Cross-References

- Live UI/CSS regressions (R-1, R-2, R-4) connect directly to [Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) (accessibility/visual test-pyramid gaps) and [Annex: Metrics](ANNEX/METRICS.md) (measured DOM/CSS outputs).
- Core domain findings (R-3) connect to [Project Review](03_PROJECT_REVIEWS/PROJECT_001_mobile-forex-automation.md) (pure core review) and [Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) (ISTQB boundary analysis).
- CI and documentation drift findings (R-6, R-7, R-8) connect to [Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) and [Migration Plans](07_MIGRATION_PLANS.md).

## Navigation Guide

Start with [Executive Summary](01_EXECUTIVE_SUMMARY.md) for the overall verdict and validation results, then proceed sequentially via the top breadcrumb and bottom navigation links through [Risks and Issues](02_RISKS_AND_ISSUES.md) to [Migration Plans](07_MIGRATION_PLANS.md). Consult [Annex: Metrics and Empirical Evidence](ANNEX/METRICS.md) for raw command output, exact test counts, dependency tables, and browser measurements.
