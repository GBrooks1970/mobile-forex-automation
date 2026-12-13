# Annex: Metrics and Empirical Evidence

[<- Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)

All measurements below were captured directly on `main` (`650f7e42fbca72eb688000432d3ee81da3ca38a9`) on 2026-12-13 using Node `v24.18.0` and npm `11.16.0` on Windows, with zero modifications to tracked source or configuration files.

## 1. Validation Commands Executed

| Command | Exit | Duration / Summary | Result |
|---|---:|---|---|
| `npm run typecheck` (`tsc --noEmit`) | 0 | Clean strict TypeScript check | PASS |
| `npm run lint` (`eslint . --max-warnings 0`) | 0 | Zero errors, zero warnings | PASS |
| `npm run test:server-ownership` | 0 | Refused unrelated port-4173 responder | PASS |
| `npm run test` (`vitest run`) | 0 | 12 files, 98/98 tests passed (5.06s) | PASS |
| `npm run test:e2e` (`playwright test`) | 0 | 31/31 executions passed across 3 projects (1.0m) | PASS |
| `npm run verify` (composite gate) | 0 | All 5 sub-gates passed end-to-end | PASS |
| `npm audit --audit-level=high` | 0 | `found 0 vulnerabilities` | PASS |
| `npm audit` | 0 | `found 0 vulnerabilities` | PASS |
| `npm audit --package-lock-only` | 0 | `found 0 vulnerabilities` | PASS |
| `gh run list --branch main --limit 3` | 0 | Runs `48983311015`, `48981625831`, `48742366470` all `completed / success` | PASS |
| Read-only Playwright probe on built `dist/` (iPhone 14 + Pixel 7) | 0 | Confirmed R-1 white-on-white `.close-btn` and R-2 mobile `.history` overflow + `.positions` clipping | DEFECTS CONFIRMED |

## 2. Test Inventory Breakdown

### Vitest Unit Suite (98 tests across 12 files)

| File | Tests | Primary Coverage |
|---|---:|---|
| [tests/unit/boundaries.spec.ts](../../../tests/unit/boundaries.spec.ts) | 27 | ISTQB boundary sweep for gross P&L, rounding, commission, swap, pips, `validateOpen`, `validateClose` |
| [tests/unit/pnl.spec.ts](../../../tests/unit/pnl.spec.ts) | 17 | PRS worked oracle, JPY pip convention, conversion rounding, swap, net P&L, edge formatters |
| [tests/unit/feed.spec.ts](../../../tests/unit/feed.spec.ts) | 12 | Seed determinism, polling-order independence, positive-integer long walk, `parseSeed` |
| [tests/unit/validate.spec.ts](../../../tests/unit/validate.spec.ts) | 10 | `validateOpen` / `validateClose` integrity rules for BUY and SELL |
| [tests/unit/session.spec.ts](../../../tests/unit/session.spec.ts) | 7 | Profile creation, deterministic `userIdFor`, credential validation, injected `KeyValueStore` |
| [tests/unit/portfolio.spec.ts](../../../tests/unit/portfolio.spec.ts) | 6 | `Portfolio.open`, no-margin balance invariance, floating P&L, equity calculation |
| [tests/unit/portfolio-close.spec.ts](../../../tests/unit/portfolio-close.spec.ts) | 6 | `Portfolio.close`, PRS net P&L, frozen history rows, timestamp validation, monotonic IDs |
| [tests/unit/ticker.spec.ts](../../../tests/unit/ticker.spec.ts) | 3 | Single-interval tick advancement, feed replay identity, `stop()` |
| [tests/unit/orderPanel.spec.ts](../../../tests/unit/orderPanel.spec.ts) | 3 | `parseLots2` valid/invalid bounds and HTML input boundary attributes |
| [tests/unit/workflow-gate.spec.ts](../../../tests/unit/workflow-gate.spec.ts) | 3 | CI-to-Pages job graph edges, failure-skip simulation, `vite.config.ts` substring check |
| [tests/unit/layout.spec.ts](../../../tests/unit/layout.spec.ts) | 2 | `layoutFor` responsive ranges and exact `599/600/1024/1025` boundaries |
| [tests/unit/meta.spec.ts](../../../tests/unit/meta.spec.ts) | 2 | `appName` and semver-shaped `appVersion` from `package.json` |
| **Total** | **98** | |

### Playwright E2E Suite (31 executions across 10 files and 3 projects)

| Project | Device / Engine | Spec Files | Executions |
|---|---|---|---:|
| `chromium-desktop` | Desktop Chrome / Chromium | `smoke` (1), `login` (4), `watchlist` (4), `order` (3), `close` (2), `jpy-sell` (1), `reload` (1), `responsive` (3) | 19 |
| `mobile-pixel` | Pixel 7 / Chromium (`hasTouch`) | `mobile/journeys.mobile` (3), `mobile/breakpoints.mobile` (3) | 6 |
| `mobile-iphone` | iPhone 14 / WebKit (`hasTouch`) | `mobile/journeys.mobile` (3), `mobile/breakpoints.mobile` (3) | 6 |
| **Total** | | **10 spec files** | **31** |

## 3. Empirical Mobile Contrast and Layout Measurements (Built `dist/`)

Measured via read-only Playwright launch against a local loopback server serving the freshly built `dist/` bundle (`?seed=771`, login `ada@example.com`):

### `.close-btn` Computed Styles (R-1)

| Device | `color` | `backgroundColor` | `borderColor` | Label Text | Contrast Ratio |
|---|---|---|---|---|---:|
| iPhone 14 (WebKit) | `rgb(255, 255, 255)` | `rgb(255, 255, 255)` | `rgb(200, 209, 218)` | `"Close"` | 1.0 : 1 (FAIL) |
| Pixel 7 (Chromium) | `rgb(255, 255, 255)` | `rgb(255, 255, 255)` | `rgb(200, 209, 218)` | `"Close"` | 1.0 : 1 (FAIL) |

### Post-Close Horizontal Overflow on `.history` (R-2)

| Device & Trade Size | `scrollWidth` | `clientWidth` | `window.innerWidth` | `visualViewport.width` | `.history` Table Width | Overflow |
|---|---:|---:|---:|---:|---:|---:|
| iPhone 14 (`0.10` lots) | 433 px | 390 px | 390 px | 390 px | 400.97 px | +43 px |
| Pixel 7 (`0.10` lots) | 434 px | 412 px | 434 px | 412 px | 400.97 px | +22 px |
| iPhone 14 (`100.00` lots) | 467 px | 390 px | 390 px | n/a | 434.73 px | +77 px |
| Pixel 7 (`100.00` lots) | 467 px | 412 px | 467 px | n/a | 434.73 px | +55 px |

### Open-Position Cell Clipping on `.positions` (`100.00` lots; R-2)

| Device | Clipped Cells | Examples (`scrollWidth` vs `clientWidth`) |
|---|---|---|
| iPhone 14 (WebKit) | 7 of 7 | `"GBP/USD"` 82 vs 44 px; `"1.25000"` 71 vs 44 px; `"\u00a30.00"` 54 vs 44 px; `"Close"` 67 vs 64 px |
| Pixel 7 (Chromium) | 6 of 7 | `"GBP/USD"` 82 vs 47 px; `"1.25000"` 71 vs 47 px; `"\u00a30.00"` 54 vs 47 px; `"Close"` 82 vs 64 px |

## 4. Dependency, Lockfile, and Licence Inventory

- **Runtime dependencies:** 0
- **Declared licence:** MIT ([LICENSE](../../../LICENSE) (lines 1-21), [package.json](../../../package.json) (line 7), [README.md](../../../README.md) (line 126))
- **Declared Node engines:** `^20.19.0 || ^22.13.0 || >=24.0.0` ([package.json](../../../package.json) (line 21))
- **Overrides:** `"nanoid": "^3.3.18"` ([package.json](../../../package.json) (line 35))

| Package (`devDependencies`) | Manifest Range | Locked (`package-lock.json`) | Local `node_modules` | Latest on npm (`npm outdated`) |
|---|---|---|---|---|
| `@eslint/js` | `^10.0.1` | `10.0.1` | `10.0.1` | up to date |
| `@playwright/test` | `^1.57.0` | `1.61.1` | `1.61.1` | `1.66.0` |
| `@types/node` | `^24.13.3` | `24.13.3` | `24.13.3` | `24.19.5` (major `26.6.12`) |
| `eslint` | `^10.7.0` | `10.16.0` | `10.7.0` (stale local) | `10.17.0` |
| `eslint-plugin-playwright` | `^2.10.5` | `2.10.5` | `2.10.5` | `2.12.2` |
| `typescript` | `^5.9.0` | `5.9.3` | `5.9.3` | `5.9.3` (major `7.0.2`) |
| `typescript-eslint` | `^8.64.0` | `8.75.0` | `8.64.0` (stale local) | `8.75.0` |
| `vite` | `^7.0.0` | `7.3.8` | `7.3.6` (stale local) | `7.3.8` (major `8.4.2`) |
| `vitest` | `^4.1.10` | `4.1.12` | `4.1.10` (stale local) | `4.1.12` (major `5.1.2`) |

Key security-patched transitive pins in `package-lock.json` (`MF-MAINT-01`): `nanoid@3.3.18`, `cross-spawn@7.1.2`, `brace-expansion@5.1.4`, `source-map-js@1.3.0`, `minimatch@11.0.12`.

---

[<- Previous: Migration Plans](../07_MIGRATION_PLANS.md) | [Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md)
