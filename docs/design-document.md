# Mobile Forex Automation — Design Document

**Version:** v0.9
**Date:** 2026-07-08T00:00:00Z
**Last Updated:** 2026-12-16
**Author:** Gary Brooks (with Claude Fable 5)
**Reviewer:** Gary Brooks (approved as-is, 2026-07-08)
**Status:** Approved and delivered — Phases 1–7, MF-MAINT-01, and LIFECYCLE-P7-B3 complete; bounded
maintenance item MF-MAINT-02 approved under `XPS-01 v1` and under review. Q1–Q3 are resolved: Vite +
vanilla TS; Screenplay layer delivered at MF-12; repo name `mobile-forex-automation`.

> Adapted from `templates/design-document.template.md`; sections that do not apply to a greenfield
> test-automation project are marked `N/A — <reason>` per the template's own rule.

---

## 1. Executive Summary

### Purpose
Fill the portfolio's most conspicuous gap — **mobile automation** — using the existing
`project-specs/Product Requirement Specification (PRS)- Mobile Forex Trading Application.md`. Because
that PRS describes an application that does **not exist**, this project delivers **two** things: a
**minimal System Under Test** (a vertical slice of the PRS's MVP as a responsive web app) and the
**mobile test-automation suite** that exercises it. The automation is the portfolio deliverable; the
SUT exists only to be tested.

### Scope
**In Scope (the MVP vertical slice, from PRS §3):**
- Email/password **login** generating a **£10,000 demo profile**.
- **Watchlist** of the 5 MVP pairs (GBP/USD, EUR/USD, USD/JPY, AUD/USD, USD/CAD) with green/red
  tick-direction flashes, fed by a **deterministic, seedable mock price feed**.
- **Market order** placement (Buy/Sell, volume in lots) that opens a position without changing cash;
  the paper-trading MVP does not model margin.
- **Close position** → compute **realised net P&L** (PRS math) → update the cash balance → move to
  **trade history**.
- **Responsive/adaptive layout** at the PRS breakpoints (mobile portrait < 600, tablet 600–1024,
  desktop split > 1024).
- **P&L + validation engine** as a pure, unit-tested module (the PRS gives worked examples as oracles).

**Out of Scope (explicitly, this phase):**
- Native mobile build (Flutter) and native drivers (Appium/Maestro) — deferred to an optional
  **Phase B** ("A now, native later", per ADR-0001).
- Live market data / real liquidity feed (we use a mock feed — never live).
- Biometric MFA, KYC onboarding, Open-Banking funding, TLS/at-rest encryption (PRS §1.3).
- Real charting engine, drawing tools, indicators beyond a stubbed EMA-50 visual (charts are poor
  automation targets — we test the data layer, not pixels).
- Limit/Stop/Trailing orders, slippage control, economic calendar, push notifications, Windows desktop.

### Key Decisions
1. **Approach A (web + Playwright mobile emulation)** now, native later — ADR-0001.
2. **Deterministic seeded mock feed** — a `?seed=` test mode makes every tick reproducible; no live data.
3. **Money as integer micro-units**, never floats (PRS §"no floating-point for money").
4. **Pure P&L/validation core** decoupled from UI, unit-tested against the PRS's worked examples.
5. **Screenplay layer for the mobile E2E**, delivered at MF-12; geometry-heavy breakpoint checks
   remain plain Playwright by design.
6. **Profile-only persistence** — the signed-in identity survives reload, while trading balance
   changes, open positions, and history are deliberately page-lifetime state — ADR-0002.

### Success Criteria
- [x] The MVP slice runs deterministically in a headless browser with a seeded feed.
- [x] The P&L engine reproduces the PRS worked example (GBP/USD, 0.5 lots, 1.25000→1.25620 = **62.0 pips
  / +£246.78 gross**) to the penny, plus commission/swap cases.
- [x] A Playwright mobile-emulation E2E suite (Pixel + iPhone descriptors) covers login → watchlist →
  order → close → history and the responsive breakpoints, green locally and in CI.
- [x] The project is CI-gated and has a verified
  [live demo](https://gbrooks1970.github.io/mobile-forex-automation/).
- [x] The project has a v1 handover, registry row (fan-outs → 8 targets), and public portfolio
  landing-page card.

---

## 2. Problem Analysis

### Current State
The portfolio covers web UI, API/BDD, multi-stack parity, WebSocket, a Screenplay library, and a
shipped product — but **nothing mobile**. `PORTFOLIO_BACKLOG.md` P-03 identifies this as the top
gap, with the forex PRS as a ready-made scenario source.

**Pain point:** the PRS is a *requirements document*, not runnable software — there is no SUT. A
mobile-automation project therefore cannot start by "writing tests"; it must first stand up a
minimal, deterministic thing to test.

### Constraints and Assumptions
**Technical constraints:**
- CI is **GitHub Actions** — no mobile device farm; the suite must run headless with no external
  services. (This is the decisive reason for Approach A; see §10.)
- Determinism is mandatory — a trading UI driven by a *live* feed would be untestable/flaky.

**Assumptions:**
- A responsive web slice is a legitimate SUT for *mobile-web* automation (device emulation, touch,
  viewport, breakpoints) and is honestly labelled as such (not native-app automation).
- The PRS's MVP scope (§3) and its worked P&L math are a sufficient, self-contained spec.

### Stakeholders
| Stakeholder | Role | Interest | Impact |
|---|---|---|---|
| Gary Brooks | Owner / portfolio author | A credible mobile-automation showcase, CI-clean | High |
| Reviewers / employers | Audience | Evidence of mobile + non-functional test skill | High |

---

## 3. Requirements

Functional requirements are the vertical slice; each maps to worklist items and test cases (§6, §8).

**FR-1 Login → demo profile.** As a trader, I log in with email/password and get a £10,000 demo
balance. *AC:* Given valid credentials, when I log in, then a demo profile with balance £10,000.00
exists and is shown. **Must.**

**FR-2 Watchlist with tick flashes.** *AC:* Given the 5 MVP pairs, when a seeded tick arrives, then
the row shows the new price and flashes green (up) or red (down) deterministically for the seed. **Must.**

**FR-3 Place market order.** *AC:* Given a pair and a valid lot size, when I Buy/Sell, then an open
position is created (schema per PRS `open_trades`); cash is unchanged and available margin is not
modelled in this paper-trading MVP. **Must.**

**FR-4 Close position → P&L → history.** *AC:* Given an open position and a seeded exit price, when I
close it, then gross/net P&L are computed per the PRS math, realised net P&L updates the cash balance,
and an immutable `trade_history` row is written. **Must.**

**FR-5 Responsive/adaptive layout.** *AC:* Given viewport < 600 px, then single-pane mobile layout;
given > 1024 px, then the split desktop workspace (watchlist / chart / order panel). **Must.**

**FR-6 P&L + validation engine.** *AC:* pip difference, gross P&L (with GBP conversion), commission,
and swap (incl. triple-Wednesday) match the PRS formulas; validation rules enforced (`volume_lots >
0` and `≤ 100.00`; BUY → `TP > entry > SL`, SELL inverse; `closed_at ≥ opened_at`; no float
money). **Must.**

### Non-Functional Requirements
- **NFR-1 Determinism.** Identical seed ⇒ identical tick sequence, prices, and P&L. No wall-clock or
  RNG without a seed. (Enables flake-free CI.)
- **NFR-2 CI-clean.** Whole suite runs headless in GitHub Actions, no device farm, no network.
- **NFR-3 No live data.** The mock feed never contacts a real market.
- **NFR-4 Maintainability.** Pure core (P&L/validation) with high unit coverage; UI thin over it.
- **NFR-5 Accessibility-verified.** Semantic markup and automated `@axe-core/playwright` WCAG
  2.0/2.1/2.2 A & AA scans plus computed contrast assertions run in `npm run verify` across desktop
  Chromium, Pixel 7 Chromium, and iPhone 14 WebKit (MF-MAINT-02, Q-2(a)).

### Requirements Traceability Matrix
| Req | Design component | Test case(s) | Status |
|---|---|---|---|
| FR-1 | Auth/session | `login.spec.ts`; `session.spec.ts` | Complete |
| FR-2 | Seeded feed + watchlist/ticker | `watchlist.spec.ts`; `feed.spec.ts`; `ticker.spec.ts` | Complete |
| FR-3 | Order panel + portfolio (open creates a position; no cash/margin change) | `order.spec.ts`; `portfolio.spec.ts` | Complete |
| FR-4 | Close/history/P&L (realised net changes cash) | `close.spec.ts`; `portfolio-close.spec.ts`; `pnl.spec.ts` | Complete |
| FR-5 | Responsive layout | `responsive.spec.ts`; Pixel/iPhone mobile breakpoint specs | Complete |
| FR-6 | P&L/validation core | PRS oracle, validation, and boundary unit suites | Complete |

---

## 4. Design Overview

### High-Level Architecture
```
        ┌────────────────────────────┐      Test harness
        │   Responsive Web SUT (UI)  │◄───── Playwright (device emulation:
        │   login · watchlist · order│        Pixel / iPhone, touch, viewport)
        │   panel · history · layout │
        └─────────────┬──────────────┘
                      │ reads/writes
        ┌─────────────▼──────────────┐      ┌──────────────────────────┐
        │  Pure core (no UI, no I/O) │      │ Seeded mock price feed    │
        │  · P&L + validation engine │◄─────│ (deterministic tick gen)  │
        │  · trade state (open/hist) │      └──────────────────────────┘
        └────────────────────────────┘
```
The **pure core** (P&L, validation, trade-state transitions) has no DOM and no I/O — unit-tested in
isolation. The **UI** is a thin responsive shell. The **mock feed** is deterministic under a seed.

### Component Overview
| Component | Responsibility | Technology | Deps |
|---|---|---|---|
| SUT UI | Render the MVP slice, responsive | TypeScript + a light web stack (Vite) | pure core, mock feed |
| Pure core | P&L, validation, trade lifecycle | TypeScript (no deps) | — |
| Mock feed | Deterministic seeded ticks | TypeScript | seed param |
| Unit tests | Verify the core against PRS oracles | Vitest | pure core |
| E2E tests | Mobile-emulation user journeys | Playwright (+ optional Screenplay) | SUT |

### Technology Stack (proposed)
| Layer | Technology | Justification |
|---|---|---|
| SUT build | Vite + TypeScript | fast, static-deployable to Pages, matches portfolio TS norm |
| Storage | in-memory portfolio + profile-only `localStorage` | identity persists; trading activity resets on reload (ADR-0002) |
| Unit | Vitest | portfolio standard (hand-baked, markdown-renderer, calculator) |
| E2E | Playwright device emulation | mobile-web without a device farm; portfolio standard |
| CI | GitHub Actions (Node 24) | portfolio baseline |

### Design Principles
- **Separation of concerns** — pure core vs UI vs feed.
- **KISS/YAGNI** — build only the slice the tests need; charts stubbed.
- **Determinism first** — seed everything.

---

## 5. Detailed Design

### 5.1 Pure core — P&L + validation
The heart of the project's testability. Functions mirror the PRS pseudocode:
- `pipDifference(direction, entry, exit)` — 10 points per pip; directional.
- `grossPnlGbpPence(...)`, `quoteCentsToGbpPence(quoteCents, gbpQuoteRatePts, rateDecimals = 5)`,
  `commissionPence(...)`, `swapQuoteCents(...)` (exact integer tenths via `defaultSwapRateTenths` and
  symmetric half-away-from-zero `divRound`, never `-0`), and `netPnlGbpPence(...)`.
- `validateOpen(order)` / `validateClose(...)` — the PRS integrity rules, enforcing positive
  safe-integer entry, exit, SL, and TP prices and finite safe-integer timestamps before directional
  comparisons.
- Money as **integer micro-units** internally; formatting only at the edge.
- `MAX_VOLUME_LOTS2 = 10_000` sets the demo business ceiling at 100.00 lots. The HTML input,
  `parseLots2`, and `validateOpen` share that constant; accepted volumes are positive safe integers.
  This deliberately tighter bound than the PRS storage shape preserves exact arithmetic and gives
  the local demo a clear, testable risk limit.

### 5.2 Trade state
`open_trades` and `trade_history` shapes per the PRS DDL (constraints become validation), plus
`conversionRatePts` recorded on closed `TradeHistoryRow` entries for race-free deterministic replay.
History rows are frozen (immutable) once written.

### 5.3 Mock price feed
`createFeed(seed)` yields a reproducible tick stream per pair (seeded PRNG, per-pair streams derived
from `(seed, pair)` so polling order cannot cross-contaminate). Test mode: `?seed=<n>` freezes the
sequence so E2E assertions on prices/flashes/P&L are exact.

**MVP conversion simplification (owner decision `MF-MAINT-02` Q-1(a)):** `createFeed.gbpQuoteRatePts`
returns the live 5-decimal `GBP/USD` feed price (`rateDecimals = 5`) for *all* non-GBP quote
currencies. This is exact for USD-quoted pairs (`GBP/USD`, `EUR/USD`, `AUD/USD`) and an intentional
MVP approximation for JPY- and CAD-quoted pairs. **Exact magnitude caveat for `USD/JPY`:** because
JPY-quoted gross P&L is denominated in sen (hundredths of a yen) and divided by `GBP/USD` (~`1.25`)
rather than a live `GBP/JPY` cross-rate (~`193.75`), displayed GBP P&L on `USD/JPY` is overstated by
roughly **155x** relative to real-world `GBP/JPY` (for example, a 1-pip / ¥1,000 move on 1.00 lot
evaluates to ~£800.00 instead of ~£5.16 at `GBP/JPY` 193.75). Acceptable for this deterministic demo
SUT; `quoteCentsToGbpPence`, `grossPnlGbpPence`, and `netPnlGbpPence` accept an explicit
`rateDecimals` parameter (pass `3` for a 3-decimal `GBP/JPY` rate in points such as `193_750`) so any
future per-quote feed upgrade avoids silent 100x scaling errors.

### 5.4 Data model
Per PRS §"open_trades" / "trade_history" — `trade_id`, `currency_pair`, `trade_direction`,
`volume_lots`, `entry_price`, `exit_price`, `close_reason`, `gross_pnl`, `net_pnl`, timestamps.

### 5.5 Persistence boundary
`localStorage` retains the demo profile so a reload keeps the same signed-in `userId` and email. Its
`balancePence` is the fixed £10,000 seed used to construct a new in-memory `Portfolio`; it is not a
durable account balance. Balance changes, open positions, and closed-trade history live only in that
page's `Portfolio` and reset when the page reloads. Signing out clears the stored profile.

The trading shell states this boundary concisely: **“Demo activity resets on reload; your profile
stays signed in.”** This is an intentional demo contract, not durable account-history behaviour.
ADR-0002 records the decision; CODEX-05 pins the cue and reset behaviour with an E2E contract test.

### 5.6 API / algorithm
N/A — no server API (local slice). The only non-trivial algorithm is the P&L math (§5.1), specified
with worked examples in the PRS.

---

## 6. Implementation Plan (phases → worklist items)
Phase 1 builds the SUT; Phases 2–3 are the automation (the deliverable); Phase 4 ships it. Each item
is one branch + PR, `/loop`-driven like the hand-baked cycle. Seeded as `docs/backlog.md` MF-01…:

- **MF-01** Project scaffold + Vite/TS + CI skeleton *(Phase 1)*
- **MF-02** Pure P&L/validation core *(Phase 1/2 — buildable before UI)*
- **MF-03** Mock seeded feed *(Phase 1)*
- **MF-04** Login + demo profile UI *(Phase 1)*
- **MF-05** Watchlist + tick flashes *(Phase 1)*
- **MF-06** Order panel + open position (paper trading; no cash/margin change on open) *(Phase 1)*
- **MF-07** Close + P&L + history *(Phase 1)*
- **MF-08** Responsive/adaptive layout *(Phase 1)*
- **MF-09** Unit suite vs PRS oracle + boundaries *(Phase 2)*
- **MF-10** E2E: login/watchlist/order/close journeys (mobile emulation) *(Phase 3)*
- **MF-11** E2E: responsive breakpoints (Pixel/iPhone/desktop) *(Phase 3)*
- **MF-12** Screenplay layer for the business-facing mobile E2E *(Phase 3; complete)*
- **MF-13** CI gate + Pages demo *(Phase 4; complete)*
- **MF-14** Handover v1 + registry row + landing-page card *(Phase 4; complete)*

### Risk Mitigation
| Risk | Prob | Impact | Mitigation |
|---|---|---|---|
| Charts hard to assert | High | Low | Stub charts; test the data layer, not pixels |
| E2E flakiness | Med | Med | Seeded deterministic feed (NFR-1); no live data |
| Scope creep (full app) | Med | High | Vertical slice only; out-of-scope list enforced |
| Native credential expected | Low | Med | ADR-0001 records "A now, native later" — Phase B optional |

---

## 7. Refactoring Strategy
N/A — greenfield project, nothing to refactor.

## 8. Testing Strategy
- **Unit (Vitest):** the P&L/validation core. Oracle = the PRS worked example (62.0 pips / +£246.78),
  the commission example (£2.50 total on 0.5 lots @ £2.50/side), triple-Wednesday swap weighting, and
  ISTQB-style boundaries (volume 0/negative; SL/TP ordering; `closed_at` == `opened_at`).
- **E2E (Playwright device emulation):** Pixel 7 + iPhone descriptors, `hasTouch`, seeded SUT.
  Screenplay journeys cover FR-1→FR-4; plain Playwright geometry assertions cover FR-5. The E2E lane
  verifies app-vs-core consistency (the UI shows what the pure core computed for the seeded replay);
  correctness itself is pinned by the PRS oracle in the unit lane above, not re-derived here.
- **CI:** GitHub Actions, Node 24, SHA-pinned actions, Playwright browsers; unit + E2E + axe-core
  gate on PR and push to `main`, plus weekly scheduled `.github/workflows/dependency-audit.yml`
  (`docs/dependency-audit-policy.md`).
- **Non-functional:** automated `@axe-core/playwright` WCAG 2.0/2.1/2.2 A & AA scans and computed
  luminance contrast checks now run across desktop Chromium, Pixel 7 Chromium, and iPhone 14 WebKit
  on login, open-position, and closed-history states; Playwright visual-regression baselines remain an
  optional future extension (portfolio gap B-5).

## 9. Migration Path
N/A — new project.

## 10. Alternatives Considered
- **A — Web + Playwright mobile emulation (CHOSEN, "now").** Proportionate, CI-clean, deterministic;
  honestly mobile-web not native.
- **C — Flutter + Appium.** Industry-standard native credential; rejected *for now* — large app build
  + painful CI (Android emulator flaky in Actions, iOS needs macOS runners). Kept as optional Phase B.
- **B — Flutter + Maestro.** Lighter native than Appium; rejected for now for the same CI/app-build
  cost. Also a Phase B candidate.

Decision recorded in **ADR-0001**; "A now, native later" per the user (2026-07-08).

For state lifetime, durable account storage was considered but rejected as disproportionate for the
demo slice. **ADR-0002** records the approved profile-only persistence and reload-reset contract.

## 11. Resolved Design Questions
- **Q1 (design):** resolved to Vite + vanilla TypeScript, keeping the SUT small and the core
  framework-free.
- **Q2 (test design):** resolved to a framework-free Screenplay layer for business journeys at
  MF-12; breakpoint geometry remains plain Playwright.
- **Q3 (naming):** resolved to `mobile-forex-automation`.

## 12. Appendices
**Glossary:** *pip* — 4th decimal (2nd for JPY); *lot* — 100,000 base units; *swap* — overnight
financing; *SUT* — system under test. **References:** the forex PRS
(`project-specs/…Mobile Forex Trading Application.md`); `PORTFOLIO_BACKLOG.md` P-03;
`PORTFOLIO_STRUCTURAL_REVIEW_2026-07-07.md` Part B gap 1.

---

## Document History
| Version | Date | Author | Changes |
|---|---|---|---|
| v0.1 | 2026-07-08 | Gary Brooks + Claude Fable 5 | Initial draft for review (Phase 0) |
| v0.1 (approved) | 2026-07-08 | Gary Brooks | Approved as-is; Q1–Q3 resolved to proposed defaults; Phase 1 authorised |
| v0.2 | 2026-07-13 | Gary Brooks + Codex | Reconciled implementation status after MF-12; traceability complete; Phase 4 remains |
| v0.3 | 2026-07-14 | Gary Brooks + Codex | Recorded verified Pages deployment; MF-13 complete; MF-14 remains |
| v0.4 | 2026-07-14 | Gary Brooks + Codex | Recorded registry, handover, and deployed landing card; MF-14 and roadmap complete |
| v0.5 | 2026-07-27 | Gary Brooks + Codex | Approved and documented profile-only persistence; trading state resets on reload (ADR-0002) |
| v0.6 | 2026-07-27 | Gary Brooks + Codex | Surfaced the reload-reset cue and added deterministic browser coverage of the contract |
| v0.7 | 2026-07-27 | Gary Brooks + Codex | Set and enforced the 100.00-lot safe-integer business boundary across UI, parser, and domain |
| v0.8 | 2026-07-27 | Gary Brooks + Codex | Reconciled FR-3/FR-4 paper-trading money model, desktop USD/JPY SELL coverage, and Node 20.19+/24 toolchain alignment (CODEX-08..10) |
| v0.9 | 2026-12-16 | Gary Brooks + Antigravity | Remediated review findings R-1..R-8 under MF-MAINT-02: mobile card tables, integer tenths swap, `rateDecimals` + §5.3 ~155x `USD/JPY` caveat (Q-1(a)), `@axe-core/playwright` WCAG gate (Q-2(a)), and weekly `dependency-audit.yml` |
