---
version: 1
created: 2026-12-10T20:02Z
updated: 2026-12-11T08:02Z
project: mobile-forex-automation
type: implementation-plan
item: MF-MAINT-01
status: implemented
approved: "2026-12-10"
approved-by: project owner
merge-authority: owner
delivered: "2026-12-11"
language: en-GB
---

# Restore Mobile Forex verification and Pages eligibility

**Recommendation.** Reopen one maintenance item. Refresh only the npm lock
within the existing manifest ranges. Require the locked install, security
checks, application tests and publication to pass before resuming workflow
adoption. The seven completed phases stay closed.

## Evidence and constraints

On 10 December 2026 a clean export of `4baf43c` passed `npm ci` on Node
24.21.0 with npm 11.19.1. The [CI command](../../.github/workflows/ci.yml)
`npm audit --audit-level=high` exited 1. A repeat against the lock confirmed
15 affected entries. Some parents inherit findings from a child.

  - One critical entry was [cross-spawn](https://github.com/advisories/GHSA-ghv9-86vm-4v8m).
    The three high entries were brace-expansion, source-map-js and Vite.
    Eleven moderate entries included the lint and test tooling.
  - The production audit exited 0 with no entries. All declared packages
    are development dependencies. They still run locally and in CI. Limit
    development servers to trusted loopback use. A clean production audit
    cannot establish the safety of a build tool or an emitted bundle.
  - [Backlog v17](../backlog.md) governs over the older handover. Preserve
    the [design](../design-document.md), [web and emulation decision](../adr/ADR-0001-approach.md)
    and [profile-only persistence](../adr/ADR-0002-profile-only-persistence.md).
    No new trading behaviour, persistence, external service or device claim.

## Design and alternatives

Use the existing ranges in [package.json](../../package.json). The only
dependency file to change is [package-lock.json](../../package-lock.json).
These are exact preferred resolutions checked against registry metadata.

| Dependency path | Current | Target |
|---|---|---|
| [Vite](https://registry.npmjs.org/vite/7.3.8) | 7.3.6 | 7.3.8 |
| [Vitest](https://registry.npmjs.org/vitest/4.1.12) and matching mocker | 4.1.10 | 4.1.12 |
| ESLint | 10.7.0 | 10.16.0 |
| typescript-eslint and aligned family | 8.64.0 | 8.75.0 |
| ESLint config-array | 0.23.5 | 0.23.7 |
| minimatch and brace-expansion | 10.2.5 and 5.0.9 | 11.0.12 and 5.1.4 |
| cross-spawn | 7.0.6 | 7.1.2 |
| source-map-js | 1.2.1 | 1.3.0 |

A transitive-only patch leaves the installed ESLint family requesting
minimatch 10. The proposed parents accept the patched 11 line. Moving to
Vite 8 or Vitest 5 widens migration risk. Keep TypeScript 5.9.3, Playwright
1.61.1, the nanoid override, the declared Node ranges and CI policy. No
new override, exception, broad update or forced installation. If the
bounded tree cannot be resolved, present the conflict and a revised plan.

A direct npm advisory lookup on 10 December returned no entries for the
listed npm targets. It did not resolve the complete graph. Verify the
actual tree and npm overrides on clean installs before recommending merge.

## Reproducible baseline

  - **Git lock blob** `1f72d7a94a155b98a78ffc6948f5e741b1d21c51` in `package-lock.json`.
  - **Full scan.** On 10 December, `npm audit --package-lock-only --json`
    exited 1. The report contained 16 distinct advisory links. Affected
    package counts and advisory counts use different units.
  - **Production scan.** Adding `--omit=dev` returned exit 0 and zero
    findings. Repeat both commands on the same baseline before changing it.

## Ordered work after approval

1. Reconcile main, concurrent work, the design, [README](../../README.md)
   test inventory and current locks. Record approval and commit this plan
   and index first. Open a maintenance entry in `docs/backlog.md`.
2. Establish the failure on the old lock in a clean export. Save audit JSON,
   exits, direct and inherited paths, versions and the lock hash. Record
   baseline test identities. Preserve the existing
   [Playwright projects](../../playwright.config.ts).
3. In isolation use targeted npm lock-only updates for the listed families.
   Start with Vite, Vitest, ESLint and typescript-eslint. Then target
   remaining indirect paths with `npm update --package-lock-only` and
   explicit package names. Use `npm explain` to verify selection.
   Check every changed parent, peer range, integrity hash, optional native
   binding and engine. Remove incidental churn by narrowing the resolution.
   Verify the manifest and unrelated pins remain byte-identical.
4. Record exact results in Outcome, the index, backlog and a dated
   `docs/implementation-logs/` entry. The new planning index serves this
   proposal. Reuse and increment it in later workflow adoption. No README workflow,
   template rollout or registration is authorised by this repair.

## Verification and delivery

  - Use the locked CI sequence on Node 24. Check the supported 20.19.0
    and 22.13.0 floors with clean installs, engine checks, type checking
    and builds. Verify Linux and Windows resolution. Require `npm ls --all`,
    `npm audit --audit-level=high` and both JSON audits to pass with zero
    entries. This stricter acceptance target applies only to this repair.
  - Install the pinned Chromium and WebKit runtimes using the local
    Playwright CLI. Run `npm run verify` with server reuse unset. Check
    type safety, lint, the server ownership probe and the documented
    97 unit tests and 31 browser executions. Reconcile any baseline drift
    before proceeding. No reduced counts, new skips or relaxed thresholds.
  - **Negative control.** Require the ownership probe to reject a foreign
    listener on port 4173 without terminating it. Use a disposable listener. Stop only
    owned processes and require the clean run to succeed.
  - Check integer P&L, commission, swap, rounding, deterministic prices,
    order closure, history and profile-only reload behaviour. Compare
    desktop Chromium, Pixel 7 emulation and iPhone 14 WebKit emulation.
    These runs establish browser behaviour only.
  - Set `VITE_BASE_PATH=/mobile-forex-automation/` for `npm run build`.
    Inspect `dist/index.html` and resolve built assets under that prefix.
    Check the PR build and expected main-only publication skip. After
    owner integration require the full main run, matching Pages revision
    and accessible assets. Smoke check the [published demo](https://gbrooks1970.github.io/mobile-forex-automation/)
    with synthetic inputs. Record evidence before returning to rest.

## Decisions for the owner

  - **Scope.** Approve one lock-only dependency repair within existing ranges and retain all product closures?
  - **Resolution.** Approve the listed targets and necessary compatible children, stopping for a revised design if a manifest edit or runtime change is needed?
  - **Acceptance.** Require empty audits, unchanged tests, both mobile emulations and verified Pages deployment before workflow adoption?
  - **Publication.** Authorise scoped commits and a draft review after approval, retaining every merge decision?

## Rollback

Withdraw a failing draft. After integration propose a reviewed revert of
the lock, retain the records and reopen the risk. The old lock can block
the normal deployment. Verify which revision remains live, keep the hold
and report any recovery gap. Never bypass the audit to republish.

## Authority and review sequence

  - **Before edits.** Recheck the latest owner decision on start, resume,
    each loop and delegation. Stop if missing, withdrawn or conflicting.
    After explicit approval of this version, record scope, date, owner and
    merge authority. Keep private wording with the maintainer. Publish
    only an authorised role summary. Commit this plan and its
    [index](_index.md) first on `codex/mf-maint-01` from reconciled main.
  - **Audit evidence.** Repeat the original failing checks in disposable
    exports. Capture `npm audit --json` and `npm audit --omit=dev --json`
    for the npm tree. Save commands, tool versions, lock hashes, raw reports and
    exits. Reject empty, malformed or unavailable responses. Compare like
    severity counts and advisory identities. If the feed changes, retain
    the dated baseline and demonstrate rejection with the saved failing
    report. Verify clean installs leave the selected locks unchanged.
  - **Review.** Check exact diffs, links, privacy, metadata and whitespace.
    Publish one scoped draft after verification. The owner decides each
    merge separately. Inspect hosted jobs, artefacts, skips and failures.
    Repeat acceptance on the integrated revision. Date delivery only after
    verification. Append evidence, limitations and the handover here and
    update the index through review.
  - **Changes.** Stop for unresolved findings outside the agreed bounds,
    compatibility losses or material scope changes. Keep the original plan,
    link a replacement both ways and seek fresh approval.

## Owner authorisation

The maintainer retains the original instruction privately. Public decision by role follows.

> On 10 December 2026 the project owner approved MF-MAINT-01 version 1 in full.

  - Repair the lock within the stated boundaries. Preserve the seven closed phases.
  - Require clean audits, unchanged coverage, mobile checks and verified publication.
  - Authorise scoped commits and a draft review. The owner decides each merge.
  - Stop for a new decision if the manifest, runtime or approved scope needs to change.

## Outcome

Planning and review used read-only evidence. The planning exemption covered
the proposal and its index. Approval was recorded before implementation.

### 10 December 2026 · Repair submitted for review

Approval commit `8a679a6` preceded the lock change `4b2aac3`. The
[implementation log](../implementation-logs/2026-12-10_mobile-forex-dependency-repair.md)
records commands, the dependency review, negative controls and limitations.

  - **Resolution.** All preferred targets resolved within the original
    manifest. The initial npm update also changed six unrelated resolutions.
    Restoring those inputs and asking npm to validate the narrower graph
    retained all fixes. No override, engine, policy or product change was needed.
  - **Baseline reconciliation.** The old count of 97 preceded GEMINI-01.
    Commit `4baf43c` added one Pages base-path test. Inspection and execution
    established 98 unit tests before repair. The factual README correction
    records the count and emulation accurately. The approved design above
    retains the original planning evidence.
  - **Result.** The full audit fell from 15 affected entries to zero.
    Production stayed at zero. Windows passed at both engine floors. Node 24
    passed all 98 unit tests and 31 browser executions with identical names.
    Both engines loaded the local subpath build and reached the trading screen.
  - **Open evidence.** Linux package selection passed locally using npm's
    platform flags. Docker Desktop could not attach its WSL data device.
    Require native Ubuntu evidence from the reviewed workflow.

Keep maintenance open. Check the draft, obtain separate merge authority,
repeat the audits on the integrated tree and inspect main CI. Verify the
published revision, asset URLs and a synthetic journey on the live demo.
Record delivery through review only after those checks. Reuse the existing
index for any later workflow adoption.

### 11 December 2026 · Delivered

  - The project owner authorised merging [PR #41](https://github.com/GBrooks1970/mobile-forex-automation/pull/41)
    and closing this item after acceptance. The merged tree at `611c356`
    matched the reviewed tree at `5f369cc`.
  - Clean installed and lock-only audits reported zero full and production
    findings. Windows and Ubuntu passed 98 unit tests and 31 browser
    executions. All three [main CI jobs](https://github.com/GBrooks1970/mobile-forex-automation/actions/runs/48740553408)
    passed.
  - Pages deployed the merged revision. Chromium and WebKit each reached
    the trading screen with a synthetic profile and a £10,000.00 balance.
    Both received the exact index, JavaScript and CSS from the hosted artefact.
  - The [delivery record](../implementation-logs/2026-12-11_mobile-forex-dependency-delivery.md)
    contains the commands, platform results and deployment evidence.
    MF-MAINT-01 closed on 11 December 2026.
