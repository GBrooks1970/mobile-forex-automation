---
version: 1
created: YYYY-MM-DDTHH:MMZ
updated: YYYY-MM-DDTHH:MMZ
project: mobile-forex-automation
type: implementation-plan
item: item-reference
status: proposed
approved: in-progress
delivered: pending
language: en-GB
---

<!--
Copy to docs/implementation-plans/YYYY-MM-DD_item-description.md. Replace
the prompts, item and UTC timestamps. Remove this note before publication.
Use draft / pending / pending while drafting. The defaults above describe
a presented proposal. Add a dated row to _index.md and bump its version.
Track approved and delivered independently as pending, in-progress or a
quoted UTC achievement date. On approval set status to approved, record
approved-by and merge-authority and commit the plan and index first.
At implementation start set status and delivered to in-progress. On
verified integration set status to implemented, date delivery and add
delivered-by, pull-request and merge-commit as applicable. Keep language last.
For blocked, deferred, rejected, cancelled or superseded work record the
reason, preserve earned dates and return inactive undated milestones to pending.
For a material change keep the original plan. Create an adjacent _v2.md,
increment version and describe the changes. Set superseded-by on the old
file and supersedes on the new one. Link the two filenames in both directions.
Reset the new version's milestones, index and present it for fresh approval.
-->

# Item and proposed change

## Goal and evidence

  - Which backlog item or new owner decision gives this work its scope?
  - What did inspection on the starting revision show?
  - Which observed results would establish acceptance?

Start with the [backlog](../backlog.md), [design](../design-document.md)
and [plan index](../implementation-plans/_index.md). Identify the relevant requirements and ADRs.
Check both [emulation](../adr/ADR-0001-approach.md) and
[profile persistence](../adr/ADR-0002-profile-only-persistence.md).

## Design and steps

Explain current behaviour, options, trade-offs and the selected change.
Name affected files, interfaces, data, risks, prerequisites and rollback
points. Put specification and decision changes first. List implementation
steps in order and identify what would require a revised plan.

## Verification and rollback

Name the baseline, expected results, negative controls and recovery steps.
Follow the [development workflow](../../README.md#development-workflow)
and [CI](../../.github/workflows/ci.yml). Use Node 24, `npm ci`,
`npm audit --audit-level=high`, the locked Chromium and WebKit browsers
and `npm run verify`. Cover server ownership, P&L and both mobile emulations.
Check the Pages subpath, assets, main deployment revision and live journey.
Record actual commands, counts, skips and platform limits. Explain how to
withdraw or revert the change and verify recovery.

## Owner decision

  - Which named version and scope does the owner approve?
  - Which risks and acceptance criteria does the owner accept?
  - Who may implement and publish, and who decides each merge?

Present the complete indexed version and wait for explicit approval.
Record the decision, owner, date, version and scope before implementation.
Keep the original wording with the maintainer and use a role summary here.
Recheck permission on start, resume, each loop and before delegation.
On a hold, record the reason and the decision needed to continue.

## Outcome

Append what happened, decisions, deviations, unresolved work and handover.
Link the [logs](../implementation-logs/), review, integrated commit and
deployment evidence. Record verification and rollback results. Update the
index and date delivery after acceptance.
