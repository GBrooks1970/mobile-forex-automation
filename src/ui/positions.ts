// Open-positions view (MF-06): one row per open trade with entry, live price,
// and floating (unrealised) P&L. Rows carry data-* so the E2E can replay the
// seeded feed and predict the exact floating P&L at any observed price.

import type { Feed } from '../core/feed.js';
import { formatGbpPence, formatLots2, formatPricePts } from '../core/format.js';
import type { Portfolio } from '../app/portfolio.js';
import type { OpenTrade } from '../core/types.js';
import { escapeHtml } from './escapeHtml.js';

function rowHtml(trade: OpenTrade, floatingPence: number): string {
  const pnlClass = floatingPence > 0 ? 'pnl-up' : floatingPence < 0 ? 'pnl-down' : '';
  const id = escapeHtml(trade.tradeId);
  const pair = escapeHtml(trade.currencyPair);
  const dir = escapeHtml(trade.tradeDirection);
  return `
    <tr data-testid="position-${id}" data-trade-id="${id}"
        data-pair="${pair}" data-direction="${dir}">
      <td data-label="Pair">${pair}</td>
      <td data-label="Side">${dir}</td>
      <td data-label="Lots">${formatLots2(trade.volumeLots2)}</td>
      <td data-label="Entry" data-testid="position-entry-${id}">${formatPricePts(trade.currencyPair, trade.entryPricePts)}</td>
      <td data-label="Price" data-testid="position-price-${id}">${formatPricePts(trade.currencyPair, trade.currentPricePts)}</td>
      <td data-label="P&amp;L" class="pnl ${pnlClass}" data-testid="position-pnl-${id}">${formatGbpPence(floatingPence)}</td>
      <td data-label="Action" class="position-actions"><button type="button" class="close-btn" data-testid="position-close-${id}" data-close="${id}" aria-label="Close position ${id} for ${pair}">Close</button></td>
    </tr>`;
}

export function renderPositions(portfolio: Portfolio, feed: Feed): string {
  const positions = portfolio.openPositions();
  const body =
    positions.length === 0
      ? `<tr data-testid="positions-empty"><td colspan="7" class="hint">No open positions</td></tr>`
      : positions
          .map((t) => rowHtml(t, portfolio.floatingPnlPence(t.tradeId, feed.gbpQuoteRatePts(t.currencyPair))))
          .join('');

  return `
    <section class="pane positions-pane" aria-labelledby="positions-heading">
      <h2 id="positions-heading">Open positions</h2>
      <div class="table-scroll">
        <table class="positions" data-testid="positions">
          <thead><tr>
            <th scope="col">Pair</th><th scope="col">Side</th><th scope="col">Lots</th>
            <th scope="col">Entry</th><th scope="col">Price</th><th scope="col">P&amp;L</th><th scope="col"><span class="sr-only">Actions</span></th>
          </tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
    </section>`;
}

/** Re-price and re-render the floating P&L of every open position (on tick). */
export function updatePositions(root: ParentNode, portfolio: Portfolio, feed: Feed): void {
  for (const trade of portfolio.openPositions()) {
    portfolio.markPrice(trade.tradeId, feed.currentPricePts(trade.currencyPair));
    const priceCell = root.querySelector<HTMLElement>(`[data-testid="position-price-${trade.tradeId}"]`);
    if (priceCell) priceCell.textContent = formatPricePts(trade.currencyPair, trade.currentPricePts);
    const pnl = portfolio.floatingPnlPence(trade.tradeId, feed.gbpQuoteRatePts(trade.currencyPair));
    const pnlCell = root.querySelector<HTMLElement>(`[data-testid="position-pnl-${trade.tradeId}"]`);
    if (pnlCell) {
      pnlCell.textContent = formatGbpPence(pnl);
      pnlCell.classList.remove('pnl-up', 'pnl-down');
      if (pnl > 0) pnlCell.classList.add('pnl-up');
      if (pnl < 0) pnlCell.classList.add('pnl-down');
    }
  }
}
