import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

function parseRgb(color: string): [number, number, number] {
  const match = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(color.trim());
  if (!match) {
    throw new Error(`Expected rgb()/rgba() computed colour, got "${color}"`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const linear = [r, g, b].map((channel) => {
    const s = channel / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const [lr = 0, lg = 0, lb = 0] = linear;
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/** WCAG 2.x contrast ratio between two computed rgb()/rgba() strings. */
export function contrastRatio(foreground: string, background: string): number {
  const l1 = relativeLuminance(parseRgb(foreground));
  const l2 = relativeLuminance(parseRgb(background));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Assert WCAG 2.0/2.1/2.2 A & AA compliance via axe-core with zero violations. */
export async function expectNoAxeViolations(page: Page, stateLabel: string): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(
    results.violations,
    `Expected 0 axe-core WCAG violations in "${stateLabel}" state`,
  ).toEqual([]);
}

/** Assert an interactive element meets WCAG AA normal-text contrast (>= 4.5:1). */
export async function expectAccessibleContrast(
  locator: Locator,
  minRatio = 4.5,
): Promise<number> {
  const colors = await locator.evaluate((el) => {
    const style = getComputedStyle(el);
    return { fg: style.color, bg: style.backgroundColor };
  });
  const ratio = contrastRatio(colors.fg, colors.bg);
  expect(
    ratio,
    `Expected contrast >= ${minRatio}:1 (got ${ratio.toFixed(2)}:1 for ${colors.fg} on ${colors.bg})`,
  ).toBeGreaterThanOrEqual(minRatio);
  return ratio;
}

/** Assert deterministic DOM accessibility invariants for the trading shell. */
export async function expectTradingShellA11yInvariants(page: Page): Promise<void> {
  // No high-frequency aria-live regions on watchlist price cells (R-4).
  await expect(page.locator('.pair-price[aria-live]')).toHaveCount(0);

  // Every table header cell must expose non-empty accessible text (R-4).
  const emptyHeaders = await page.locator('table th').evaluateAll((headers) =>
    headers.filter((th) => (th.textContent ?? '').trim().length === 0).length,
  );
  expect(emptyHeaders).toBe(0);
}
