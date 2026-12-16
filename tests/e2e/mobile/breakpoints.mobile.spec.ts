import { expect, test, type Page } from '@playwright/test';
import { expectAccessibleContrast, expectTradingShellA11yInvariants } from '../../support/a11y.js';
import { login } from '../../support/login.js';

// MF-11 / MF-MAINT-02 (FR-5, device side): the responsive layout verified on
// REAL device viewports (Pixel 7 / iPhone 14), not a resized desktop window.
// Asserts single-pane mobile stacking, zero horizontal document overflow
// against clientWidth AND viewportSize (never window.innerWidth alone), zero
// visible cell clipping in open-position and post-close states at 0.10 and
// 100.00 lots, and WCAG AA contrast on the position Close button.

async function expectNoOverflowOrCellClipping(page: Page, tableSelector: string): Promise<void> {
  const viewportWidth = page.viewportSize()?.width ?? 0;
  expect(viewportWidth).toBeGreaterThan(0);

  const metrics = await page.evaluate((selector) => {
    const doc = document.documentElement;
    const cells = [...document.querySelectorAll<HTMLElement>(`${selector} tbody td`)];
    const clipped = cells
      .map((cell) => ({
        text: (cell.textContent ?? '').trim(),
        scrollWidth: cell.scrollWidth,
        clientWidth: cell.clientWidth,
      }))
      .filter((c) => c.clientWidth > 0 && c.scrollWidth > c.clientWidth + 1);
    return {
      docScroll: doc.scrollWidth,
      docClient: doc.clientWidth,
      cellCount: cells.length,
      clipped,
    };
  }, tableSelector);

  expect(metrics.cellCount).toBeGreaterThan(0);
  expect(metrics.docScroll).toBeLessThanOrEqual(metrics.docClient + 1);
  expect(metrics.docScroll).toBeLessThanOrEqual(viewportWidth + 1);
  expect(metrics.clipped, `Expected zero clipped cells in ${tableSelector}`).toEqual([]);
}

test('the device is a portrait, sub-600px viewport that selects the mobile layout', async ({
  page,
}) => {
  await login(page, { seed: 11, interaction: 'tap' });
  const viewport = page.viewportSize();
  expect(viewport).not.toBeNull();
  const vp = await page.evaluate(() => ({
    w: document.documentElement.clientWidth,
    h: document.documentElement.clientHeight,
  }));
  expect(vp.w).toBeLessThan(600);
  expect(vp.h).toBeGreaterThan(vp.w); // portrait
  await expect(page.getByTestId('workspace')).toHaveAttribute('data-layout', 'mobile');
});

test('the workspace is single-pane on the device: panes stack, not side by side', async ({
  page,
}) => {
  await login(page, { seed: 11, interaction: 'tap' });
  const watch = await page.getByTestId('col-watch').boundingBox();
  const main = await page.getByTestId('col-main').boundingBox();
  expect(watch).not.toBeNull();
  expect(main).not.toBeNull();
  // TS narrowing only -- the expects above already fail the test first if either is null.
  // eslint-disable-next-line playwright/no-conditional-in-test
  if (!watch || !main) return;

  // Stacked: main starts at/after the watchlist's bottom, sharing the left edge.
  expect(main.y).toBeGreaterThanOrEqual(watch.y + watch.height - 1);
  expect(Math.abs(main.x - watch.x)).toBeLessThan(2);
});

test('open positions and trade history fit the device width with legible contrast at 0.10 and 100.00 lots', async ({
  page,
}) => {
  await login(page, { seed: 11, interaction: 'tap' });
  await expectTradingShellA11yInvariants(page);

  for (const volume of ['0.10', '100.00']) {
    await page.getByTestId('order-volume').fill(volume);
    await page.getByTestId('order-buy').tap();

    const position = page.locator('[data-testid^="position-"][data-trade-id]').first();
    await expect(position).toBeVisible();
    const tradeId = (await position.getAttribute('data-trade-id')) ?? '';
    expect(tradeId).not.toBe('');

    const closeBtn = page.getByTestId(`position-close-${tradeId}`);
    await expectAccessibleContrast(closeBtn, 4.5);
    await expectNoOverflowOrCellClipping(page, '[data-testid="positions"]');

    await closeBtn.tap();
    await expect(page.getByTestId(`position-${tradeId}`)).toBeHidden();
    await expect(page.locator(`[data-testid^="history-"][data-trade-id="${tradeId}"]`)).toBeVisible();
    await expectNoOverflowOrCellClipping(page, '[data-testid="history"]');
  }
});
