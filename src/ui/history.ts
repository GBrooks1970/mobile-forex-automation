// Trade-history view (MF-07, FR-4): closed positions with their realised net
// P&L. Read-only — mirrors the immutable trade_history rows.

import { formatGbpPence, formatLots2, formatPricePts } from '../core/format.js';
import type { Portfolio } from '../app/portfolio.js';
import type { TradeHistoryRow } from '../core/types.js';
import { escapeHtml } from './escapeHtml.js';

function rowHtml(row: TradeHistoryRow): string {
  const cls = row.netPnlPence > 0 ? 'pnl-up' : row.netPnlPence < 0 ? 'pnl-down' : '';
  const historyId = escapeHtml(row.historyId);
  const tradeId = escapeHtml(row.tradeId);
  const pair = escapeHtml(row.currencyPair);
  const dir = escapeHtml(row.tradeDirection);
  const reason = escapeHtml(row.closeReason);
  const rateAttr = row.conversionRatePts === null ? '' : String(row.conversionRatePts);
  return `
    <tr data-testid="history-${historyId}" data-trade-id="${tradeId}" data-reason="${reason}" data-rate="${rateAttr}">
      <td data-label="Pair">${pair}</td>
      <td data-label="Side">${dir}</td>
      <td data-label="Lots">${formatLots2(row.volumeLots2)}</td>
      <td data-label="Entry" data-testid="history-entry-${tradeId}">${formatPricePts(row.currencyPair, row.entryPricePts)}</td>
      <td data-label="Exit" data-testid="history-exit-${tradeId}">${formatPricePts(row.currencyPair, row.exitPricePts)}</td>
      <td data-label="Net P&amp;L" class="pnl ${cls}" data-testid="history-pnl-${tradeId}">${formatGbpPence(row.netPnlPence)}</td>
    </tr>`;
}

export const MAX_DISPLAYED_HISTORY_ROWS = 50;

export function renderHistory(portfolio: Portfolio): string {
  const rows = portfolio.history();
  const displayed = rows.slice(-MAX_DISPLAYED_HISTORY_ROWS);
  const body =
    displayed.length === 0
      ? `<tr data-testid="history-empty"><td colspan="6" class="hint">No closed trades yet</td></tr>`
      : [...displayed].reverse().map(rowHtml).join(''); // newest first for display
  const truncationHint =
    rows.length > MAX_DISPLAYED_HISTORY_ROWS
      ? `<p class="hint" data-testid="history-truncation-hint">Showing latest ${MAX_DISPLAYED_HISTORY_ROWS} of ${rows.length} trades</p>`
      : '';

  return `
    <section class="pane history-pane" aria-labelledby="history-heading">
      <h2 id="history-heading">Trade history</h2>
      ${truncationHint}
      <div class="table-scroll">
        <table class="history" data-testid="history">
          <thead><tr>
            <th scope="col">Pair</th><th scope="col">Side</th><th scope="col">Lots</th>
            <th scope="col">Entry</th><th scope="col">Exit</th><th scope="col">Net P&amp;L</th>
          </tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
    </section>`;
}
