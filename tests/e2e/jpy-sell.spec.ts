import { expect, test } from '@playwright/test';
import { commissionPence, grossPnlGbpPence } from '../../src/core/pnl.js';
import { login } from '../support/login.js';
import { gbp, parsePricePts } from '../support/prices.js';

// CODEX-08 / review R-6: connect the JPY-precision and SELL partitions through
// the desktop UI without multiplying the Pixel/iPhone project matrix.

const SEED = 5150;
const PAIR = 'USD/JPY' as const;
const VOLUME_LOTS2 = 10;

test('USD/JPY SELL keeps three-decimal prices and exact signed history', async ({ page }) => {
  await login(page, { seed: SEED });
  await page.getByTestId('order-pair').selectOption(PAIR);
  await page.getByTestId('order-volume').fill('0.10');
  await page.getByTestId('order-sell').click();

  const position = page.locator('[data-testid^="position-"][data-trade-id]');
  await expect(position).toHaveCount(1);
  await expect(position).toHaveAttribute('data-pair', PAIR);
  await expect(position).toHaveAttribute('data-direction', 'SELL');

  const observedTradeId = await position.getAttribute('data-trade-id');
  expect(observedTradeId).not.toBeNull();
  const tradeId = observedTradeId as string;

  const entryCell = page.getByTestId(`position-entry-${tradeId}`);
  const priceCell = page.getByTestId(`position-price-${tradeId}`);
  await expect(entryCell).toHaveText(/^\d+\.\d{3}$/);
  const entryText = (await entryCell.textContent())?.trim() ?? '';

  await expect
    .poll(async () => (await priceCell.textContent())?.trim(), { timeout: 15_000 })
    .not.toBe(entryText);

  // Close with a genuine user-level Playwright click; exact exit price and
  // conversion rate are captured atomically by Portfolio.close() onto the
  // immutable history row (`data-rate` + `history-exit-*`).
  await page.getByTestId(`position-close-${tradeId}`).click();

  const history = page.locator(`[data-testid^="history-"][data-trade-id="${tradeId}"]`);
  await expect(history).toHaveCount(1);
  await expect(history).toHaveAttribute('data-reason', 'MANUAL');
  await expect(history).toHaveAttribute('data-rate', /^\d+$/);
  await expect(history).toContainText(PAIR);
  await expect(history).toContainText('SELL');
  await expect(history).toContainText('0.10');

  const historyEntry = page.getByTestId(`history-entry-${tradeId}`);
  const historyExit = page.getByTestId(`history-exit-${tradeId}`);
  const historyPnl = page.getByTestId(`history-pnl-${tradeId}`);
  await expect(historyEntry).toHaveText(/^\d+\.\d{3}$/);
  await expect(historyExit).toHaveText(/^\d+\.\d{3}$/);

  const recordedExitText = (await historyExit.textContent())?.trim() ?? '';
  const entryPts = parsePricePts(PAIR, (await historyEntry.textContent()) ?? '');
  const exitPts = parsePricePts(PAIR, recordedExitText);
  const gbpUsdRatePts = Number(await history.getAttribute('data-rate'));
  expect(exitPts).not.toBe(entryPts);
  expect(gbpUsdRatePts).toBeGreaterThan(0);

  const gross = grossPnlGbpPence(
    PAIR,
    'SELL',
    VOLUME_LOTS2,
    entryPts,
    exitPts,
    gbpUsdRatePts,
  );
  const net = gross - commissionPence(VOLUME_LOTS2);
  const expectedPnl = gbp(net);
  await expect(historyPnl).toHaveText(expectedPnl);
  await expect(page.getByTestId('account-balance')).toHaveText(gbp(1_000_000 + net));
  await expect(page.getByTestId('account-equity')).toHaveText(gbp(1_000_000 + net));

  // A later tick must not mutate the closed row's recorded values.
  const watchRow = page.getByTestId(`watch-row-${PAIR}`);
  const closedAtSeq = Number(await watchRow.getAttribute('data-seq'));
  await expect
    .poll(async () => Number(await watchRow.getAttribute('data-seq')), { timeout: 15_000 })
    .toBeGreaterThan(closedAtSeq);
  await expect(historyEntry).toHaveText(entryText);
  await expect(historyExit).toHaveText(recordedExitText);
  await expect(historyPnl).toHaveText(expectedPnl);
});
