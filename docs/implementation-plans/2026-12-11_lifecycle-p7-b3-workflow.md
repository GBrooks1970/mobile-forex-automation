---
version: 1
created: 2026-12-09T18:15Z
updated: 2026-12-11T08:19Z
project: mobile-forex-automation
type: implementation-plan
item: LIFECYCLE-P7-B3
status: in-progress
approved: "2026-12-10"
approved-by: project owner
merge-authority: owner
delivered: in-progress
local-edition-created: 2026-12-11T08:18Z
language: en-GB
---

# Mobile Forex development workflow · v1

Give a contributor opening a fresh clone a route from the current project
decision to an approved plan, verified delivery and a usable handover.

## Starting evidence

At `ac3df45`, [backlog v19](../backlog.md) closes all seven product phases
and MF-MAINT-01. The [repair delivery record](../implementation-logs/2026-12-11_mobile-forex-dependency-delivery.md)
and [main CI](https://github.com/GBrooks1970/mobile-forex-automation/actions/runs/48742366470)
establish the baseline. On 11 December the high-threshold audit and the
lock audit both passed. The live index, JavaScript and CSS matched the
artefact for deployment `8465860571`.

  - Use the [design](../design-document.md) and the decisions on
    [browser emulation](../adr/ADR-0001-approach.md) and
    [profile persistence](../adr/ADR-0002-profile-only-persistence.md).
  - Reuse the [plan index](_index.md). Its existing MF-MAINT-01 row records
    the delivered repair. Put the plan template beside the log template.
    The work covers contributor documentation. Product phases are closed.

## Design and order

  1. Save the approved local edition and add a row to the existing index.
     Commit them together on `codex/lifecycle-p7-b3` before editing guidance.
  2. Under **Development Workflow** in the [README](../../README.md),
     answer five questions about current authority, planning, permission,
     verification and handover. A reader should reach each record from
     this checkout. Use a role summary for public approval evidence.
  3. Adapt the shared plan format in `docs/templates/implementation-plan.template.md`.
     Include the project's acceptance checks, independent milestones and
     reciprocal links for revised plans. Preserve the existing log template.
  4. Verify the branch and publish one draft for review. The owner
     decides each merge. After integration rerun the gates, verify Pages
     and append delivery evidence here and in the index through review.

## Acceptance and rollback

  - From a standalone export, follow the README to the backlog, plan,
    index, template, design, ADRs and evidence. Check exact path case,
    anchors, metadata, public wording, scope and whitespace. Remove the
    heading and break the index link separately. Each control must fail
    and then pass when restored.
  - Rehearse a proposal and a replacement version, including a broken
    reverse link. Check the decision before starting, resuming, continuing
    a loop or delegating. Missing, stale, withdrawn, superseded or
    conflicting approval stops implementation and records the next decision.
  - Follow the [CI workflow](../../.github/workflows/ci.yml) on Node 24.
    Run `npm ci`, `npm audit --audit-level=high`, install the locked Chromium
    and WebKit browsers and run `npm run verify`. Require server ownership,
    P&L coverage, desktop Chromium and both phone emulations. Build with
    `VITE_BASE_PATH=/mobile-forex-automation/` and resolve the emitted assets.
  - Inspect actual PR jobs, artefacts and skips. After an authorised merge
    match the Pages deployment to the integrated revision and check the
    live demo. Withdraw a failed draft or propose a reviewed revert after
    integration. Retain decisions and repeat the affected checks.

## Authority

The project owner approved LIFECYCLE-P7-B3 v1 on 10 December 2026 with
audit recovery as a prerequisite. On 11 December the owner authorised
continuing Mobile Forex adoption, reusing its index, running the checks
and opening a draft PR. The maintainer holds the original decision.

  - The scope covers this project edition, the index entry, README guidance
    and plan template. The owner retains each merge decision.
  - Recheck authority on resume, in each loop and before delegation. Seek
    approval of a linked replacement version for a material design change.

## Outcome

The planning exemption covers preparation and indexing of this approved
local edition. Append implementation, verification and handover evidence
as it becomes available.

### 11 December 2026 · Draft review

Commit `e89142e` recorded the plan and index before the README and
template edits. The README links the current decisions and all five
workflow questions. The template is usable from the plan directory.
The existing MF-MAINT-01 index row retains its recorded delivery.
Review the project checks on the draft. Delivery requires the owner's
merge decision and acceptance on the integrated revision.
