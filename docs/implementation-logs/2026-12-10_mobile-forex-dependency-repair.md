# Mobile Forex dependency repair · 10 December 2026

**Backlog item** [MF-MAINT-01](../backlog.md#active-maintenance)

**Repository** mobile-forex-automation

**Branch** `codex/mf-maint-01`

**Dependency commit** `4b2aac3`

**Review** Pre-merge evidence. See the [plan outcome](../implementation-plans/2026-12-10_mf-maint-01-dependency-repair.md#outcome) for subsequent decisions.

## Session summary

The existing verification suite passed on the original tree even though
the high-threshold audit blocked publication. The repaired lock cleared
the audit while preserving the test inventory. This log covers the work
before integration. No live deployment is claimed.

## Objectives

  1. Reproduce the blocking audit and verify the selected graph. Complete.
  2. Preserve behaviour, engine support and the Pages subpath. Local checks passed.
  3. Verify native CI, integration and publication. Awaiting review.

## Test results

Clean exports used npm 11.19.1. Windows ran the full suite on Node 24.21.0.
Elapsed times cover the local verification command. They are single observations.

| Check | Original | Repaired |
|---|---|---|
| Full npm audit, affected entries | 15, exit 1 | 0, exit 0 |
| Production audit | 0, exit 0 | 0, exit 0 |
| High-threshold audit | Exit 1 | Exit 0 |
| Unit tests | 98 passed in 12 files | Same 98 passed |
| Browser executions | 19 desktop, 6 Pixel, 6 iPhone | Same 31 passed |
| `npm run verify` | 19.569 s, exit 0 | 26.350 s, exit 0 |

  - **Negative controls.** The original full JSON matched the planning
    advisory identities. One critical, three high and eleven moderate
    affected entries represented 16 distinct links. Installed and lock-only
    checks agreed. In both suites the ownership probe required Playwright
    to refuse an unrelated responder on port 4173. The subsequent suite
    owned its server and passed. No listener remained on that port.
  - **Identity.** With server reuse unset, compare `vitest list` and
    `playwright test --list --reporter=list` from the locked tools.
    Sorted identities matched exactly. The extra unit test relative to
    the previous README checks the Pages base path in
    [workflow-gate.spec.ts](../../tests/unit/workflow-gate.spec.ts).
  - **Behaviour.** Type checking, lint, ownership, unit and browser gates
    passed. Coverage includes P&L, rounding, swap, order closure, history
    and reload boundaries. Pixel 7 Chromium and iPhone 14 WebKit runs use
    emulation. No physical handset was tested.

## Changes implemented

Only [package-lock.json](../../package-lock.json) changed in the dependency
commit. The manifest, source, tests, workflow and licences are unchanged.

1. Start with the lock from `4baf43c`. Run `npm ci`,
   `npm audit --audit-level=high`, `npm audit --json` and
   `npm audit --omit=dev --json`. Repeat the JSON checks with
   `--package-lock-only`. Retain raw output and exits locally.
2. In a separate copy run the targeted resolution below.

```text
npm update --package-lock-only --ignore-scripts --no-audit --no-fund vite vitest eslint typescript-eslint @eslint/config-array minimatch brace-expansion cross-spawn source-map-js
```

3. The trial also refreshed six compatible records unnecessarily. Use the
   original lock entries for sourcemap-codec, the ESLint plugin's nested
   ignore, chai, flatted, semver and tinyrainbow as resolver input. Run
   `npm install --package-lock-only --ignore-scripts --no-audit --no-fund`.
   Compare the graph before accepting it. Registry choices can move.
4. Repeat clean installs, graph checks and audits from the resulting lock.
   Require normal install behaviour on the native test runners. The resolver
   flags above apply only to generating the lock.

| Git contents with LF endings | SHA-256 |
|---|---|
| Original lock | `01781730758c7752c739f43c2827596d95bd329ca53819501f67052b8890be7f` |
| Repaired lock | `adb84215f49f030e494a1b928a512cb254aa229c1dda8803c14aa67d1eb013e3` |

## Technical decisions

  - **Bound the update.** Vite 7.3.8 and Vitest 4.1.12 stay on their
    existing majors. ESLint 10.16.0, config-array 0.23.7 and
    typescript-eslint 8.75.0 allow minimatch 11.0.12. Brace-expansion
    resolves to 5.1.4, cross-spawn to 7.1.2 and source-map-js to 1.3.0.
    The Vitest family and mocker resolve to 4.1.12.
  - **Inspect the graph.** The lock changed 31 records, added ten and
    removed json-buffer. The main new paths support ESLint's file cache
    and pattern matching. All 41 new or changed registry records matched
    the published tarball URL and SHA-512. Checked parent paths with
    `npm explain`. TypeScript 5.9.3, Playwright 1.61.1 and nanoid 3.3.18
    stayed fixed. npm still warns about explicit install-script coverage
    for esbuild 0.28.1. The existing policy is unchanged.
  - **Check the floors.** Node 20.19.0 and 22.13.0 on Windows passed
    `npm ci --engine-strict`, `npm ls --all`, all audits,
    `npm run typecheck` and `npm run build`. Node 24 also passed strict
    installation, graph and audit checks. Clean installs preserved the
    candidate lock, manifest and every other tracked input.
  - **Separate platform evidence.** Windows selected x64 esbuild 0.28.1
    and Rollup 4.62.2 bindings. A separate
    `npm ci --engine-strict --os=linux --cpu=x64 --libc=glibc --ignore-scripts`
    selected the corresponding Linux packages and passed graph and audit
    checks. This checks resolution only. Local Docker startup failed.
    Check the Ubuntu run for native build and test evidence.
  - **Exercise the subpath.** Install the locked Chromium and WebKit
    browsers. Build with `VITE_BASE_PATH=/mobile-forex-automation/`.
    A temporary loopback server served the generated index under that
    prefix. Both engines fetched the CSS and JavaScript and reached the
    trading screen using synthetic credentials. The server was closed.

## Documentation updates

The backlog tracks one open maintenance item. The README count correction
uses the factual update exemption. The plan and index use planning metadata.
This dated log and the public README and backlog retain their local formats.

## Lessons learned

A passing application suite can coexist with a blocking dependency audit.
Comparing test identities also caught the stale documentation count.

## Recommendations and next steps

  - Inspect native CI and obtain the owner's merge decision.
  - After integration verify main, both audits and live Pages. Append final
    evidence to the plan, update the index and close the backlog through review.
  - If recovery is needed, follow the approved rollback and retain the hold.

Logged on 10 December 2026 by Codex.
