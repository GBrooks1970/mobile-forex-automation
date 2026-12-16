/// <reference types="node" />

import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { resolveBasePath } from '../../vite.config.js';

const ciWorkflowUrl = new URL('../../.github/workflows/ci.yml', import.meta.url);
const auditWorkflowUrl = new URL('../../.github/workflows/dependency-audit.yml', import.meta.url);
const legacyPagesWorkflowUrl = new URL('../../.github/workflows/pages.yml', import.meta.url);
const ciWorkflow = readFileSync(ciWorkflowUrl, 'utf8');
const auditWorkflow = readFileSync(auditWorkflowUrl, 'utf8');

function extractJobBlock(yaml: string, name: string): string | null {
  const lines = yaml.split(/\r?\n/);
  const start = lines.findIndex((line) => line === `  ${name}:`);
  if (start === -1) return null;
  const next = lines.findIndex((line, index) => index > start && /^ {2}[\w-]+:$/.test(line));
  return lines.slice(start, next === -1 ? undefined : next).join('\n');
}

function requiredJob(jobBlock: string): string | undefined {
  return /^ {4}needs: ([\w-]+)$/m.exec(jobBlock)?.[1];
}

function extractJobHeader(jobBlock: string): string {
  const stepsIndex = jobBlock.search(/^ {4}steps:/m);
  return stepsIndex === -1 ? jobBlock : jobBlock.slice(0, stepsIndex);
}

function checkActionPins(yaml: string, label: string, violations: string[]): void {
  const lines = yaml.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    const match = /^\s*-?\s*uses:\s*([^\s#]+)/.exec(line);
    if (!match) continue;
    const ref = match[1] ?? '';
    if (!/^[^@]+@[0-9a-f]{40}$/.test(ref)) {
      violations.push(`${label}: action "${ref}" is not pinned to a 40-character commit SHA`);
    }
    if (ref.startsWith('actions/checkout@')) {
      const lookahead = lines.slice(i + 1, i + 5).join('\n');
      if (!/persist-credentials:\s*false/.test(lookahead)) {
        violations.push(`${label}: actions/checkout at line ${i + 1} missing persist-credentials: false`);
      }
    }
  }
}

export function validateWorkflowContract(ciYaml: string, auditYaml: string): string[] {
  const violations: string[] = [];

  // Workflow-level CI concurrency must not cancel push-to-main deployments.
  if (/^concurrency:[\s\S]*?cancel-in-progress:\s*true\b/m.test(ciYaml)) {
    violations.push('ci.yml: workflow-level cancel-in-progress: true cancels main deployments');
  }
  if (!/cancel-in-progress:\s*\$\{\{\s*github\.event_name == 'pull_request'\s*\}\}/.test(ciYaml)) {
    violations.push('ci.yml: workflow concurrency must scope cancel-in-progress to pull_request');
  }

  for (const jobName of ['verify', 'pages', 'deploy'] as const) {
    const block = extractJobBlock(ciYaml, jobName);
    if (!block) {
      violations.push(`ci.yml: missing required job "${jobName}"`);
      continue;
    }
    const header = extractJobHeader(block);
    if (!/^ {4}timeout-minutes:\s*\d+/m.test(header)) {
      violations.push(`ci.yml: job "${jobName}" missing timeout-minutes`);
    }
    if (jobName === 'pages' || jobName === 'deploy') {
      if (/\balways\(\)|\bfailure\(\)/.test(header)) {
        violations.push(`ci.yml: job "${jobName}" has forbidden always()/failure() bypass`);
      }
    }
  }

  const pages = extractJobBlock(ciYaml, 'pages');
  const deploy = extractJobBlock(ciYaml, 'deploy');

  if (pages) {
    if (requiredJob(pages) !== 'verify') {
      violations.push('ci.yml: pages job must depend on verify');
    }
    if (!pages.includes("if: github.event_name == 'push' && github.ref == 'refs/heads/main'")) {
      violations.push('ci.yml: pages upload must be restricted to main pushes');
    }
    if (/pages:\s*write/.test(pages)) {
      violations.push('ci.yml: pages job must not hold pages: write permission');
    }
  }

  if (deploy) {
    const deployHeader = extractJobHeader(deploy);
    if (requiredJob(deploy) !== 'pages') {
      violations.push('ci.yml: deploy job must depend on pages');
    }
    if (
      !deployHeader.includes("github.event_name == 'push'") ||
      !deployHeader.includes("github.ref == 'refs/heads/main'") ||
      !deployHeader.includes("needs.pages.result == 'success'")
    ) {
      violations.push('ci.yml: deploy job must require main push and needs.pages.result == success');
    }
    if (!/pages:\s*write/.test(deployHeader) || !/id-token:\s*write/.test(deployHeader)) {
      violations.push('ci.yml: deploy job missing pages: write or id-token: write permissions');
    }
    if (
      !/^ {4}concurrency:/m.test(deployHeader) ||
      !/cancel-in-progress:\s*false/.test(deployHeader)
    ) {
      violations.push('ci.yml: deploy job must define concurrency with cancel-in-progress: false');
    }
  }

  checkActionPins(ciYaml, 'ci.yml', violations);

  // Weekly scheduled dependency-audit workflow checks (XPS-01 D6).
  if (!/schedule:[\s\S]*?cron:\s*'0 6 \* \* 1'/.test(auditYaml)) {
    violations.push('dependency-audit.yml: missing weekly Monday 06:00 UTC schedule');
  }
  if (!/workflow_dispatch:/.test(auditYaml)) {
    violations.push('dependency-audit.yml: missing workflow_dispatch trigger');
  }
  if (
    !/pull_request:[\s\S]*?\.github\/workflows\/dependency-audit\.yml/.test(auditYaml) ||
    !/package\.json/.test(auditYaml) ||
    !/package-lock\.json/.test(auditYaml)
  ) {
    violations.push('dependency-audit.yml: missing PR path triggers for workflow/manifest/lockfile');
  }
  if (/pages:\s*write|id-token:\s*write|deploy-pages/.test(auditYaml)) {
    violations.push('dependency-audit.yml: must hold read-only permissions and never deploy Pages');
  }
  if (!/permissions:\s*\r?\n\s*contents:\s*read/.test(auditYaml)) {
    violations.push('dependency-audit.yml: missing explicit contents: read permissions');
  }
  if (!/cancel-in-progress:\s*false/.test(auditYaml)) {
    violations.push('dependency-audit.yml: concurrency must set cancel-in-progress: false');
  }
  const auditJob = extractJobBlock(auditYaml, 'audit');
  if (!auditJob) {
    violations.push('dependency-audit.yml: missing audit job');
  } else {
    const auditHeader = extractJobHeader(auditJob);
    if (!/^ {4}timeout-minutes:\s*\d+/m.test(auditHeader)) {
      violations.push('dependency-audit.yml: audit job missing timeout-minutes');
    }
    if (!auditJob.includes('npm ci') || !auditJob.includes('npm audit --audit-level=high')) {
      violations.push('dependency-audit.yml: audit job must run npm ci and npm audit --audit-level=high');
    }
  }

  checkActionPins(auditYaml, 'dependency-audit.yml', violations);

  return violations;
}

describe('CI, Pages, and weekly dependency-audit workflow contracts', () => {
  it('validates the live ci.yml and dependency-audit.yml with zero contract violations', () => {
    expect(existsSync(legacyPagesWorkflowUrl)).toBe(false);
    expect(validateWorkflowContract(ciWorkflow, auditWorkflow)).toEqual([]);
  });

  it('skips artifact construction and deployment after a controlled verification failure', () => {
    const pagesBlock = extractJobBlock(ciWorkflow, 'pages');
    const deployBlock = extractJobBlock(ciWorkflow, 'deploy');
    expect(pagesBlock).not.toBeNull();
    expect(deployBlock).not.toBeNull();

    const outcomes = new Map<string, 'failure' | 'skipped' | 'success'>([['verify', 'failure']]);
    for (const [job, block] of [
      ['pages', pagesBlock ?? ''],
      ['deploy', deployBlock ?? ''],
    ] as const) {
      const dependency = requiredJob(block);
      const header = extractJobHeader(block);
      expect(dependency).toBeDefined();
      expect(/\balways\(\)|\bfailure\(\)/.test(header)).toBe(false);
      outcomes.set(job, outcomes.get(dependency ?? '') === 'success' ? 'success' : 'skipped');
    }

    expect(outcomes.get('pages')).toBe('skipped');
    expect(outcomes.get('deploy')).toBe('skipped');
  });

  it('fails closed on mutated workflow negative controls (bypass, main cancel, tag pin, write perms, missing timeout)', () => {
    const pagesBypass = ciWorkflow.replace('    needs: verify', '    needs: verify\n    if: always()');
    expect(validateWorkflowContract(pagesBypass, auditWorkflow)).toContain(
      'ci.yml: job "pages" has forbidden always()/failure() bypass',
    );

    const deployBypass = ciWorkflow.replace(
      "needs.pages.result == 'success'",
      'failure()',
    );
    expect(validateWorkflowContract(deployBypass, auditWorkflow).length).toBeGreaterThan(0);

    const mainCancel = ciWorkflow.replace(
      "cancel-in-progress: ${{ github.event_name == 'pull_request' }}",
      'cancel-in-progress: true',
    );
    expect(validateWorkflowContract(mainCancel, auditWorkflow)).toContain(
      'ci.yml: workflow-level cancel-in-progress: true cancels main deployments',
    );

    const unpinnedTag = ciWorkflow.replace(
      'actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7',
      'actions/checkout@v7',
    );
    expect(validateWorkflowContract(unpinnedTag, auditWorkflow)).toContain(
      'ci.yml: action "actions/checkout@v7" is not pinned to a 40-character commit SHA',
    );

    const auditWithPagesWrite = auditWorkflow.replace(
      '  contents: read',
      '  contents: read\n  pages: write',
    );
    expect(validateWorkflowContract(ciWorkflow, auditWithPagesWrite)).toContain(
      'dependency-audit.yml: must hold read-only permissions and never deploy Pages',
    );

    const missingTimeout = ciWorkflow.replace(/^ {4}timeout-minutes: 15\r?\n/m, '');
    expect(missingTimeout).not.toBe(ciWorkflow);
    expect(validateWorkflowContract(missingTimeout, auditWorkflow)).toContain(
      'ci.yml: job "verify" missing timeout-minutes',
    );
  });

  it('configures VITE_BASE_PATH programmatically via vite.config.ts', async () => {
    expect(resolveBasePath({})).toBe('/');
    expect(resolveBasePath({ VITE_BASE_PATH: '/mobile-forex-automation/' })).toBe(
      '/mobile-forex-automation/',
    );

    vi.stubEnv('VITE_BASE_PATH', '/mobile-forex-automation/');
    vi.resetModules();
    try {
      const mod = (await import('../../vite.config.js')) as { default: { base?: string } };
      expect(mod.default.base).toBe('/mobile-forex-automation/');
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
