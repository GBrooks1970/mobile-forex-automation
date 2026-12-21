# Mobile Forex Automation

Mobile test-automation portfolio project — the mobile discipline for the
[test-automation portfolio](https://gbrooks1970.github.io/portfolio/).

Because the source spec (a Mobile Forex Trading App PRS) describes an application that doesn't exist,
this project delivers **two** things:

1. a **minimal System Under Test** — a responsive-web vertical slice of the PRS's MVP (demo login →
   5-pair watchlist with tick flashes → market order → close → P&L → history → adaptive layout),
   driven by a **deterministic, seeded mock price feed** (never live data); and
2. the **mobile test-automation suite** that exercises it — **Playwright device emulation**
   (Pixel / iPhone, touch, viewport, responsive breakpoints) plus a **Vitest** unit suite for the
   pure P&L / validation core.

The automation is the deliverable; the SUT exists only to be tested.

**[Launch the live demo](https://gbrooks1970.github.io/mobile-forex-automation/)** — any
well-formed email and password opens a £10,000 demo profile. No real money or live market data is
used. The demo intentionally persists only the signed-in profile: **trading balance changes, open
positions, and trade history reset on reload**. The matching in-app cue is: “Demo activity resets on
reload; your profile stays signed in.” See
[`ADR-0002`](docs/adr/ADR-0002-profile-only-persistence.md) for the approved boundary.

## Status

**Delivery and maintenance.** MF-01…MF-14, TRIAGE-01…06, CODEX-01…10, GEMINI-01…05, MF-MAINT-01,
LIFECYCLE-P7-B3, and `MF-MAINT-02` ([PR #46](https://github.com/GBrooks1970/mobile-forex-automation/pull/46),
`e7dfbab`, remediating Antigravity Gemini 4 v1 review findings `R-1`–`R-8` and adding weekly
dependency-audit monitoring) are delivered on `main`, with zero open maintenance items. Coverage
spans the responsive SUT, deterministic domain core, desktop/mobile E2E, emulated Pixel/iPhone
breakpoint and clipping checks, automated `@axe-core/playwright` WCAG 2.0/2.1/2.2 A & AA scans,
Screenplay journeys, SHA-pinned CI gate, verified Pages deployment, registry onboarding,
[session handovers](https://github.com/GBrooks1970/test-automation-portfolio/tree/main/session-notes),
and [portfolio landing card](https://gbrooks1970.github.io/portfolio/). The suite contains
**140 unit tests + 36 Playwright executions** (including 9 axe-core WCAG scans across desktop Chromium,
Pixel 7 Chromium, and iPhone 14 WebKit). See
[`docs/design-document.md`](docs/design-document.md),
[`docs/adr/ADR-0001-approach.md`](docs/adr/ADR-0001-approach.md) (approach: web + Playwright
emulation, "A now, native later"),
[`docs/adr/ADR-0002-profile-only-persistence.md`](docs/adr/ADR-0002-profile-only-persistence.md)
(profile persistence and trading-state reset), [`docs/dependency-audit-policy.md`](docs/dependency-audit-policy.md),
and [`docs/backlog.md`](docs/backlog.md) (current maintenance, roadmap and review history).

## Development Workflow

  - **What is authoritative now?** Start with the [backlog](docs/backlog.md).
    All seven product phases, MF-MAINT-01, LIFECYCLE-P7-B3, and `MF-MAINT-02`
    are closed on `main` (zero open maintenance items). For scope and behaviour read the
    [design](docs/design-document.md), the [emulation decision](docs/adr/ADR-0001-approach.md)
    and the [profile persistence decision](docs/adr/ADR-0002-profile-only-persistence.md).
    The [plan index](docs/implementation-plans/_index.md) lists current
    decisions. Use the [latest delivery record](docs/implementation-logs/2026-12-16_mf-maint-02-review-remediation.md)
    for current verification evidence.
  - **Does the change need a plan?** For an investigation, planning, a factual
    update, a correction that preserves meaning, a log or a handover, record
    the exemption and its reason. For substantive work, including changes to behaviour, scope or policy,
    write the full proposal using the [plan template](docs/templates/implementation-plan.template.md).
    Add it to the index, present that version and wait for explicit owner approval.
  - **May work start or continue?** Record the approved version, scope,
    owner, date and merge authority. Commit the plan and index first.
    Check the latest decision before starting, resuming, each loop and
    delegation. If authority is missing, stale, withdrawn or conflicting,
    stop and record the decision needed. For a material change, keep the
    earlier plan, link both versions and obtain fresh approval.
  - **What proves delivery?** Follow the [commands](#commands) and
    [CI workflow](.github/workflows/ci.yml) on Node 24. Run the high-threshold
    audit and the full verification suite. Check server ownership on port 4173,
    P&L, desktop Chromium, Pixel 7 Chromium and iPhone 14 WebKit emulation.
    Build with `VITE_BASE_PATH=/mobile-forex-automation/` and check the asset
    URLs. Inspect PR checks and expected skips. The owner decides each merge.
    On main, verify CI, the deployed revision, live assets and synthetic login.
    Withdraw a failing draft or propose a reviewed revert and repeat the checks.
  - **What remains?** Append results, limitations and open decisions to the
    plan's Outcome. Update its index row and link the [implementation logs](docs/implementation-logs/).
    Record the integrated commit and verified deployment before dating delivery.
    The maintainer can supply private decision wording. Publish a role summary.

Track `approved` and `delivered` independently. Each moves from `pending`
to `in-progress` and then a quoted UTC date. Stop on `blocked`, `deferred`,
`rejected`, `cancelled` or `superseded`. Preserve earned dates and record
the reason. See the [workflow adoption plan](docs/implementation-plans/2026-12-11_lifecycle-p7-b3-workflow.md).

## Approach

Approach **A** (web + Playwright mobile emulation) — proportionate and CI-clean (headless in GitHub
Actions, no device farm), deterministic via the seeded feed. A native layer (Appium/Maestro) is an
optional later **Phase B** (ADR-0001).

The MVP uses a paper-trading money model: opening an order creates a position without changing cash
or modelling margin. The cash balance changes only when realised net P&L is applied on close.

## Test evidence

- **Unit:** 140 Vitest tests across 15 files covering seeded feed determinism, integer P&L/commission/swap
  (including explicit `rateDecimals` and symmetric odd-lot rounding), safe-integer validation boundaries,
  hardened session storage, portfolio lifecycle, escaped UI views (`positions`, `history` cap, `watchlist`),
  rAF resize throttling, and fail-closed CI/audit workflow contracts.
- **Desktop E2E:** 20 Chromium journeys for login, watchlist ticks, order/close/equity/P&L, USD/JPY SELL,
  reload reset, live responsive reflow, and `@axe-core/playwright` WCAG 2.0/2.1/2.2 A & AA + contrast checks.
- **Mobile E2E:** 16 mobile executions — 8 on Pixel 7 (Chromium/Android characteristics) and 8 on
  iPhone 14 (WebKit/iOS characteristics) — using touch input for Screenplay single- and multi-position
  trading journeys (`test.step` narratives), real-viewport breakpoint, zero-overflow, and zero-clipping
  assertions at `0.10` and `100.00` lots, plus `@axe-core/playwright` WCAG scans across login,
  open-position, and closed-history states. The E2E lane verifies app-vs-core consistency; correctness
  is pinned by the PRS oracle in the unit lane.
- **CI and Scheduled Audit:** SHA-pinned [CI](.github/workflows/ci.yml) runs `npm audit --audit-level=high`
  and `npm run verify` on every PR and push to `main` (Playwright reports retained on failure, PR
  cancellation scoped strictly to pull requests, and `pages-deploy` concurrency protecting `main`
  deployments). A failed verification skips both Pages artifact construction and deployment. Weekly
  [Dependency audit](.github/workflows/dependency-audit.yml) runs every Monday at `06:00 UTC` (plus
  `workflow_dispatch` and PR path filters) with read-only `contents: read` permissions and 7-day audit
  JSON artefacts per [`docs/dependency-audit-policy.md`](docs/dependency-audit-policy.md).
- **Deployment:** successful `main` verification unlocks the least-privilege Pages upload and deploy
  jobs. PRs validate the production build and asset paths without uploading or deploying. The public
  login → order → price move → close → history → balance journey has been smoke-tested.

## Commands

Use Node.js 20.19 or later within the Node 20 release line for local development. The locked
toolchain also supports Node 22 from 22.13 onwards, and Node 24+; CI uses Node 24 as the portfolio
baseline.

```bash
npm ci
npm audit --audit-level=high
npx playwright install chromium webkit   # once, for all browser projects
npm run dev      # SUT dev server
npm run verify   # typecheck + lint + server-ownership probe + unit + built-app e2e
```

The canonical E2E gate owns port `4173` and refuses to reuse any responder already listening there,
so its evidence always comes from the freshly built current checkout. Interactive reuse is separate
and explicitly opt-in: start the intended preview yourself, then set
`PLAYWRIGHT_REUSE_SERVER=1` only for that `npm run test:e2e` invocation.

## Licence

[MIT](LICENSE).
