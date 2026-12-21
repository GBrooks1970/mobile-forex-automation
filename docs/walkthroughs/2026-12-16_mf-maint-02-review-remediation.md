---
version: 1
created: 2026-12-16T18:54Z
project: mobile-forex-automation
type: walkthrough
language: en-GB
---

# Walkthrough: MF-MAINT-02 Review Remediation, Mobile UI Repair, and CI Hardening

<!--
  AUDIENCE: Project owner and reviewers inspecting the MF-MAINT-02 delivery batch.
  PURPOSE:  Record empirical changes, verification counts, negative controls, and operational state
            prior to owner merge review.
  LOCATION: docs/walkthroughs/2026-12-16_mf-maint-02-review-remediation.md
-->

## Summary

Executed owner-approved plan [MF-MAINT-02 v1](../implementation-plans/2026-12-14_mf-maint-02-review-remediation-and-hardening.md) on branch `maint/mf-maint-02-review-remediation` from `origin/main` (`7303f8d`). All eight findings (`R-1` to `R-8`) from the Antigravity Gemini 4 v1 code review are remediated, weekly scheduled dependency auditing (`XPS-01` Decision D6) is live, `@axe-core/playwright` WCAG 2.0/2.1/2.2 A & AA scans run across desktop Chromium, Pixel 7 Chromium, and iPhone 14 WebKit (`Q-2(a)`), and all npm audit gates return zero vulnerabilities after patching transitive `semver` (`7.8.5 -> 7.8.6`, `GHSA-rfgr-cjwv-66j6`).

## Scoped Commits (Pre-Docs)

| Commit | Scope |
|---|---|
| `1b2c088` | Record owner approval of `MF-MAINT-02 v1`, update `_index.md`, open `MF-MAINT-02` and record `LIFECYCLE-P7-B3` in `docs/backlog.md` (v20) |
| `b86704d` | Add `@axe-core/playwright@^4.14.1` (`devDependencies`), patch `semver@7.8.6`, transition plan to `in-progress` |
| `97fbea7` | Pure core integer tenths swap, `rateDecimals`, safe-integer validation, `conversionRatePts`, and hardened `session.ts` (`R-3`, `R-8`) |
| `a7e4fb7` | `.close-btn` contrast repair, mobile stacked cards, `.sr-only` Actions header, watchlist `aria-live` removal, `escapeHtml.ts`, `bindResizeLayout`, history truncation hint (`R-1`, `R-2`, `R-4`, `R-8`) |
| `4244b1f` | Scope fixed table column widths to `@media (min-width: 600px)` so mobile card cells never clip (`R-2`) |
| `ce8764a` | Desktop + mobile `@axe-core/playwright` specs, strict `clientWidth`/`viewportSize`/zero-clipping mobile breakpoint assertions, Screenplay `test.step` + multi-position `PlaceMarketOrder.sell` + `ClosePosition`, shared `login.ts`, genuine `.click()` in `jpy-sell.spec.ts`, `eslint-plugin-playwright` on `tests/screenplay/**` (`R-1`, `R-2`, `R-4`, `R-5`) |
| `6bf104f` | SHA-pinned Actions, `main` Pages deploy concurrency, `.github/workflows/dependency-audit.yml` + policy doc, `VITE_BASE_PATH: '/'` in Playwright, probe socket cleanup, fail-closed `workflow-gate.spec.ts` (`R-6`, D6) |

## Verification Evidence (Captured Locally, Node `v24.18.0`, npm `11.16.0`)

  - **Dependency audits:**
    - `npm audit --audit-level=high`: exit `0`, `0 vulnerabilities`.
    - `npm audit --package-lock-only`: exit `0`, `0 vulnerabilities`.
    - `npm audit --package-lock-only --omit=dev`: exit `0`, `0 vulnerabilities`.
  - **Subpath Pages build + ambient-env isolation:**
    - `VITE_BASE_PATH=/mobile-forex-automation/ npm run build`: exit `0` (`675ms`), `dist/index.html` emits `"/mobile-forex-automation/assets/index-Cq7FfiWG.js"` and `"/mobile-forex-automation/assets/index-D8nUTwmk.css"`.
    - Running `npm run verify` in the same shell with `VITE_BASE_PATH` still exported passed completely because `playwright.config.ts` pins `VITE_BASE_PATH: '/'`.
  - **Full `npm run verify` (`PLAYWRIGHT_REUSE_SERVER` unset):**
    - `tsc --noEmit`: exit `0`.
    - `eslint . --max-warnings 0` (including `tests/screenplay/**`): exit `0`.
    - `node scripts/probe-playwright-server-ownership.mjs`: exit `0` (`canonical Playwright refused port 4173 reuse`).
    - `vitest run`: **140/140 passed** across 15 files (`7.94 s`, `0` skipped).
    - `playwright test`: **36/36 passed** (`1.2 m`, `retries: 0`, `0` skipped) across `chromium-desktop` (20), `mobile-pixel` (8), and `mobile-iphone` (8), including 9 `@axe-core/playwright` WCAG scans with `0` violations.

## Mandatory Failing Negative Controls

| Control | Fault Injected | Observed Failing Output |
|---|---|---|
| `R-1` `.close-btn` contrast | Restored `color: #fff` on `.close-btn` | `a11y.spec.ts` exit `1`: `Expected contrast >= 4.5:1 (got 1.00:1 for rgb(255, 255, 255) on rgb(255, 255, 255))` |
| `R-2` Mobile overflow | Appended `width: 500px !important` on `.history` | `breakpoints.mobile.spec.ts` exit `1` on both `mobile-pixel` (`<= 413`, got `526`) and `mobile-iphone` (`<= 391`, got `526`) |
| `R-3` Core rounding/validation | Odd-lot swap, 3-dp JPY scale, negative/`NaN` SL/TP/timestamps | Pinned in `pnl.spec.ts`, `boundaries.spec.ts`, and `validate.spec.ts` |
| `R-4` Accessibility guards | Re-injected watchlist `aria-live="polite"` and empty `<th></th>` | Vitest (`watchlist.spec.ts`, `positions.spec.ts`) exit `1` and Playwright `a11y.spec.ts` exit `1` (`locator('.pair-price[aria-live]')` received `5`) |
| `R-5` Workflow contract | Mutated YAML fixtures (`if: always()`, `failure()`, `cancel-in-progress: true`, `@v7`, `pages: write`, missing timeout) | All 6 mutated controls rejected by `validateWorkflowContract` in `workflow-gate.spec.ts` |
| `R-6` Server ownership | Unrelated HTTP responder bound to port `4173` | Refused non-zero with `"already used"` during `npm run test:server-ownership` |
| `R-8` Tampered storage / XSS | `userId: '"><img src=x>'`, invalid balance, throwing `KeyValueStore` | Rejected and escaped in `session.spec.ts`, `positions.spec.ts`, and `history.spec.ts` |

## Next Steps

  - Open one consolidated PR from `maint/mf-maint-02-review-remediation` targeting `main` and wait for both GitHub Actions workflows (`CI` and `Dependency audit`) to complete green.
  - Stop for explicit owner merge authority; never merge autonomously.
  - Post-merge: verify `main` CI (`verify -> pages -> deploy`), live GitHub Pages assets and mobile contrast/layout, close `MF-MAINT-02`, author parent-repository handover `v4`, and execute separate post-merge stale branch pruning per `Q-3(a)`.
