# Mobile Forex dependency repair delivery · 11 December 2026

**Item** [MF-MAINT-01](../implementation-plans/2026-12-10_mf-maint-01-dependency-repair.md#outcome)

The project owner authorised the merge of [PR #41](https://github.com/GBrooks1970/mobile-forex-automation/pull/41)
and closure after successful acceptance. GitHub merged the reviewed head
`5f369cc` into `4baf43c` at 07:57:08 UTC. The [merged revision](https://github.com/GBrooks1970/mobile-forex-automation/commit/611c356b22e5db7ba8c198ea8e2630c1fe457b7a)
has the same tree as the reviewed head.

## Audits on main

A clean Windows export used Node 24.21.0 and npm 11.19.1. The earlier
full audit had 15 affected entries. The production baseline was zero.
See the [repair log](2026-12-10_mobile-forex-dependency-repair.md).

| Command | Exit | Result on the merged tree |
|---|---|---|
| `npm ci --engine-strict` and `npm ls --all` | 0 each | Clean install and valid dependency tree |
| `npm audit --audit-level=high` | 0 | Zero findings |
| `npm audit --json` | 0 | Zero affected entries |
| `npm audit --omit=dev --json` | 0 | Zero production entries |
| Both JSON commands with `--package-lock-only` | 0 each | Zero entries in both reports |

  - All four JSON reports included the dependency inventory and an empty
    vulnerabilities object. The 95 tracked files matched the original
    export byte for byte after verification.
  - `npm run verify` passed in 32.491 s, including the server ownership
    check, types, lint, 98 unit tests in 12 files and 31 browser executions.
    The subpath build passed with `VITE_BASE_PATH=/mobile-forex-automation/`.

## Main CI and Pages

  - All three jobs passed in [main run 48740553408](https://github.com/GBrooks1970/mobile-forex-automation/actions/runs/48740553408).
    Ubuntu used Node 24.22.3 and npm 11.19.1. The audit reported zero.
    The ownership check, 98 unit tests and 31 browser executions passed.
    CI skipped the failure-only Playwright report.
  - The Pages job checked the asset paths and uploaded `github-pages`
    artefact `16499296011`. GitHub recorded successful deployment
    `8465641612` of `611c356` at 07:59:39 UTC. The [deployment job](https://github.com/GBrooks1970/mobile-forex-automation/actions/runs/48740553408/job/149832482408)
    points to the [published demo](https://gbrooks1970.github.io/mobile-forex-automation/).
  - The JavaScript and CSS in the deployed archive matched the local build
    byte for byte. The Windows HTML contained two extra blank lines.
    Both browsers received the exact index, JavaScript and CSS bytes from
    the hosted archive, verified by HTTP status and SHA-256.

## Live synthetic login

At 08:01 UTC, fresh browser contexts opened the published project path.
Each entered a synthetic email and password, submitted the form and
verified the trading screen, displayed email and opening demo balance.

| Browser | Emulation | Balance | Index, JS and CSS |
|---|---|---|---|
| Chromium 149.0.7827.55 | Pixel 7 | £10,000.00 | All HTTP 200, three matching hashes |
| WebKit 26.5 | iPhone 14 | £10,000.00 | All HTTP 200, three matching hashes |

MF-MAINT-01 passed its delivery criteria on 11 December 2026. The
[backlog](../backlog.md#completed-maintenance) records closure.
