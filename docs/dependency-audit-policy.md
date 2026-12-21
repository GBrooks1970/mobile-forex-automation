# Dependency Audit Policy

This policy defines how `mobile-forex-automation` audits npm dependencies across local checks, pull requests, and scheduled monitoring.

## Scope and Posture

  - **Zero runtime dependencies:** The built browser application ships no third-party runtime packages (`dependencies` is absent in `package.json`).
  - **Development toolchain included:** Every package in `devDependencies` (Vite, Vitest, TypeScript, ESLint, Playwright, and `@axe-core/playwright`) runs locally and in GitHub Actions, and Vite emits the GitHub Pages bundle. Both full (`dev` + `prod`) and production-only (`--omit=dev`) scans are captured.
  - **Locked installs only:** CI and scheduled audits restore dependencies exclusively with `npm ci` against `package-lock.json`.

## Automated Gates and Cadence

| Workflow | Trigger | Blocking Gate | Evidence |
|---|---|---|---|
| [CI](../.github/workflows/ci.yml) | Pull requests and pushes to `main` | `npm audit --audit-level=high` (blocks `pages` and `deploy`) | Job log |
| [Dependency audit](../.github/workflows/dependency-audit.yml) | Mondays `06:00 UTC`, manual `workflow_dispatch`, and PRs touching the workflow or lockfile/manifest | `npm audit --audit-level=high` | 7-day `dependency-audit-*` artefact containing `npm-audit-full.json` and `npm-audit-prod.json` |

## Least-Privilege and Integrity Rules

  - `.github/workflows/dependency-audit.yml` runs with `permissions: { contents: read }` only. It has no `pages: write` or `id-token: write` permission and cannot upload or deploy GitHub Pages.
  - All GitHub Actions in both workflows are pinned to 40-character commit SHAs, with `persist-credentials: false` on `actions/checkout`.
  - Empty or malformed JSON audit responses fail the capture step rather than passing silently.
  - Automated contract tests in `tests/unit/workflow-gate.spec.ts` fail closed if permissions widen, action pins revert to mutable tags, or failure bypasses are added.

## Remediation Expectations

  - **High / Critical advisories:** Block merges and Pages deployment immediately. Refresh `package-lock.json` via a bounded, owner-approved maintenance change and re-verify with `npm ci`, all three audit checks (`--audit-level=high`, `--package-lock-only`, `--package-lock-only --omit=dev`), and `npm run verify`.
  - **Moderate / Low advisories:** Visible in the uploaded weekly JSON artefacts; patch within safe manifest ranges during maintenance cycles to keep the lockfile at zero vulnerabilities wherever patched releases exist.
  - **No silent bypasses:** Never bypass the dependency audit or lower thresholds to republish GitHub Pages.
