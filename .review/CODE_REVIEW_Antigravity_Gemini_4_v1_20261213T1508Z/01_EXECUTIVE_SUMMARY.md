# Executive Summary

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Risks and Issues ->](02_RISKS_AND_ISSUES.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)

## Overall Verdict

`mobile-forex-automation` remains a well-structured, fast, and deterministic mobile-web test-automation showcase. Its core engineering strengths -- zero runtime dependencies, an integer-money domain core, a per-pair seeded mock feed, strict TypeScript + ESLint gates, a clean preview-server ownership probe, and a single exact-SHA `verify -> pages -> deploy` GitHub Actions workflow -- prove sound senior automation judgement.

However, this review identified **two HIGH-severity live UI regressions** and **three MEDIUM-severity defects** that directly contradict the "0 open items, all phases verified" posture in [docs/backlog.md](../../docs/backlog.md) (v19, lines 237-242). Most notably, the Phase 7 remediation commit `4baf43c` (`GEMINI-01..05`) shipped without automated tests for four of its five changes and inadvertently broke the position Close button into **white text on a white background** (R-1) while adding a **6.25 Hz screen-reader live-region flood** on the watchlist (R-4). Independent empirical inspection on emulated iPhone 14 and Pixel 7 viewports also exposed **real horizontal overflow on Trade History** after closing a default `0.10`-lot trade and **severe column clipping on Open Positions** (R-2) -- both missed by the existing mobile breakpoint test.

## Validation Summary

All canonical local checks ran in the foreground on `main` (`650f7e4`) using Node `v24.18.0` and npm `11.16.0` (Docker-free):

- `npm run verify`: **PASS** (exit 0; `tsc --noEmit`, `eslint . --max-warnings 0`, `probe-playwright-server-ownership.mjs`, 98/98 Vitest unit tests across 12 files, 31/31 Playwright E2E executions across `chromium-desktop` [19], `mobile-pixel` [6], and `mobile-iphone` [6]).
- `npm audit --audit-level=high`, `npm audit`, and `npm audit --package-lock-only`: **PASS** (exit 0, 0 vulnerabilities at all severities).
- Read-only Playwright empirical probe against the freshly built `dist/` on iPhone 14 (WebKit) and Pixel 7 (Chromium): **REVEALED DEFECTS** R-1 (`.close-btn` `rgb(255, 255, 255)` on `rgb(255, 255, 255)`) and R-2 (`scrollWidth` 433 vs `clientWidth` 390 on iPhone 14; `scrollWidth` 434 vs `clientWidth` 412 on Pixel 7 after closing a `0.10`-lot trade).
- Note on local `node_modules` freshness: `package-lock.json` is up to date from `MF-MAINT-01` (`vitest@4.1.12`, `vite@7.3.8`, `eslint@10.16.0`), whereas the pre-existing local `node_modules/` on disk still held pre-PR #41 installs (`vitest@4.1.10`, `vite@7.3.6`, `eslint@10.7.0`). No implementation or dependency changes were made during this review.

## Design Quality

- **Clear architectural boundaries:** The pure domain core (`src/core/`), stateful application layer (`src/app/`), string-rendered views (`src/ui/`), shell orchestrator (`src/main.ts`), and test harness (`tests/`) maintain crisp separation with injected storage, clock, and scheduler seams.
- **Honest scope and ADR discipline:** [docs/adr/ADR-0001-approach.md](../../docs/adr/ADR-0001-approach.md) ("mobile-web now, native Phase B later") and [docs/adr/ADR-0002-profile-only-persistence.md](../../docs/adr/ADR-0002-profile-only-persistence.md) (profile persists; trading state resets on reload) set explicit, verifiable boundaries rather than over-claiming.
- **Deterministic replay architecture:** Per-pair FNV-1a-seeded `mulberry32` streams (`src/core/feed.ts`) paired with a single interval ticker (`src/app/ticker.ts`) and `data-seq` DOM attributes eliminate feed-induced E2E flakiness.
- **Visual and accessibility blind spot:** Because no axe-core or visual-contrast gate runs in `verify`, Phase 7 CSS and ARIA changes regressed both visual usability (R-1) and screen-reader ergonomics (R-4) while leaving every existing test green.
- **Mobile table layout gap:** Solving mobile tap jitter via `table-layout: fixed` on `.positions` clipped all numeric columns on 390 px viewports, while `.history` remained an unconstrained 6-column table that overflows horizontally on both emulated phones (R-2).

## Code Quality

- **Strong static typing and strict linting:** `tsconfig.json` enables `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes`, paired with type-checked ESLint (`--max-warnings 0`) and zero runtime npm dependencies.
- **High-craft operational testing:** `scripts/probe-playwright-server-ownership.mjs` and the unified `verify -> pages -> deploy` CI graph (`CODEX-02`, `CODEX-03`) are unusually mature quality engineering controls for a portfolio repository.
- **Subtle numerical and validation inconsistencies:** `swapQuoteCents` breaks the integer-only/half-away-from-zero contract by using floating-point rates with `Math.round` (yielding `-0` at `volumeLots2 = 1`), and `validateOpen`/`validateClose` leave negative/`NaN` SL, TP, and close-timestamp values unguarded (R-3).
- **Uneven test discipline on recent edits:** While Phases 1-6 carry strong unit and browser coverage, Phase 7 (`GEMINI-01..05`) introduced untested UI caps (`MAX_DISPLAYED_HISTORY_ROWS`), a brittle source-text regex test (`workflow-gate.spec.ts`), and unverified CSS/ARIA edits (R-1, R-4, R-5).
- **Documentation and helper drift:** `CHANGELOG.md`, `docs/design-document.md` (v0.8 history), `README.md` (linking handover v1 instead of v3), and 7 duplicated `login()` helpers across E2E specs have drifted behind the repository's latest delivered work (R-5, R-7).

## Main Highlights

- **Zero-flake mobile E2E across two browser engines:** Running the built Vite bundle against Pixel 7 (Chromium/Android) and iPhone 14 (WebKit/iOS) with touch-first `tap()` interactions and deterministic replay assertions passed 31/31 executions cleanly with `retries: 0`.
- **Canonical preview-server ownership gate:** Refusing silent reuse of an existing port-4173 listener -- and proving that refusal automatically in `npm run verify` -- is a standout automation-reliability pattern.
- **Exact-SHA CI-to-Pages deployment gating:** PRs verify and build without deploying, while `main` only deploys after `verify` and `pages` succeed on the exact commit, with `pages: write` and `id-token: write` scoped strictly to the `deploy` job.
- **Clean dependency audit and MIT licensing:** Zero runtime dependencies, zero current `npm audit` findings across both full and lock-only scans, and consistent MIT licence declarations across `LICENSE`, `package.json`, and `README.md`.

## Pedagogical Value

- **Strong teaching model for deterministic automation:** Mid-level QA engineers can learn directly from the seeded PRNG feed, atomic `row.evaluate` snapshots (`watchlist.spec.ts`, `jpy-sell.spec.ts`), integer-money domain isolation, and hand-rolled Screenplay primitives (`tests/screenplay/`).
- **Cautionary lesson on unverified "quick fixes":** The Phase 7 regressions (R-1, R-4) provide an equally valuable teaching point: even small CSS or ARIA "improvements" break live user journeys when merged without automated contrast, accessibility, or responsive layout assertions covering all post-action states.
- **Clear improvement path:** Fixing R-1 through R-4 and adding a lightweight axe-core accessibility check would restore complete alignment between the repo's strong engineering standards and its live user experience.

---

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T1508Z.md) | [Next: Risks and Issues ->](02_RISKS_AND_ISSUES.md)
