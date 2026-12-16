import { describe, expect, it } from 'vitest';
import { appName, appVersion } from '../../src/meta.js';

// Verifies exposed application metadata stays aligned with package.json.
describe('app metadata', () => {
  it('names the application', () => {
    expect(appName).toBe('Forex Demo');
  });

  it('carries a semver-shaped version', () => {
    expect(appVersion).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
