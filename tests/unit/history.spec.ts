import { describe, expect, it } from 'vitest';
import { Portfolio } from '../../src/app/portfolio.js';
import { MAX_DISPLAYED_HISTORY_ROWS, renderHistory } from '../../src/ui/history.js';

function closeTrades(portfolio: Portfolio, count: number): void {
  for (let i = 1; i <= count; i++) {
    const opened = portfolio.open(
      { currencyPair: 'GBP/USD', tradeDirection: 'BUY', volumeLots2: 10 },
      125_000,
      i * 10,
    );
    if (!opened.ok) throw new Error('expected valid open');
    const closed = portfolio.close(opened.trade.tradeId, 125_010 + i, i * 10 + 5, 125_010 + i);
    if (!closed.ok) throw new Error('expected valid close');
  }
}

describe('renderHistory', () => {
  it('renders the empty placeholder without a truncation hint when no trades exist', () => {
    const html = renderHistory(new Portfolio('demo-abc12345', 1_000_000));
    expect(html).toContain('data-testid="history-empty"');
    expect(html).not.toContain('data-testid="history-truncation-hint"');
    expect(html).toContain('class="table-scroll"');
  });

  it('orders closed trades newest-first, exposes data-rate, and carries mobile data-labels', () => {
    const portfolio = new Portfolio('demo-abc12345', 1_000_000);
    closeTrades(portfolio, 2);
    const html = renderHistory(portfolio);

    const firstIndex = html.indexOf('data-testid="history-demo-abc12345-h0002"');
    const secondIndex = html.indexOf('data-testid="history-demo-abc12345-h0001"');
    expect(firstIndex).toBeGreaterThan(-1);
    expect(secondIndex).toBeGreaterThan(firstIndex);
    expect(html).toContain('data-rate="125012"');
    expect(html).toContain('data-label="Net P&amp;L"');
    expect(html).not.toContain('data-testid="history-truncation-hint"');
  });

  it('caps rendered rows at MAX_DISPLAYED_HISTORY_ROWS and displays a truncation hint when exceeded', () => {
    const atLimit = new Portfolio('demo-abc12345', 1_000_000);
    closeTrades(atLimit, MAX_DISPLAYED_HISTORY_ROWS);
    const atLimitHtml = renderHistory(atLimit);
    expect(atLimitHtml.match(/data-testid="history-demo-abc12345-h\d+"/g)).toHaveLength(
      MAX_DISPLAYED_HISTORY_ROWS,
    );
    expect(atLimitHtml).not.toContain('data-testid="history-truncation-hint"');

    const overLimit = new Portfolio('demo-abc12345', 1_000_000);
    closeTrades(overLimit, MAX_DISPLAYED_HISTORY_ROWS + 5);
    const overLimitHtml = renderHistory(overLimit);
    expect(overLimitHtml.match(/data-testid="history-demo-abc12345-h\d+"/g)).toHaveLength(
      MAX_DISPLAYED_HISTORY_ROWS,
    );
    expect(overLimitHtml).toContain('data-testid="history-demo-abc12345-h0055"');
    expect(overLimitHtml).toContain('data-testid="history-demo-abc12345-h0006"');
    expect(overLimitHtml).not.toContain('data-testid="history-demo-abc12345-h0005"');
    expect(overLimitHtml).toContain(
      `data-testid="history-truncation-hint">Showing latest ${MAX_DISPLAYED_HISTORY_ROWS} of ${MAX_DISPLAYED_HISTORY_ROWS + 5} trades</p>`,
    );
  });

  it('escapes special characters in interpolated identifiers (defence in depth)', () => {
    const portfolio = new Portfolio('"><img src=x>', 1_000_000);
    closeTrades(portfolio, 1);
    const html = renderHistory(portfolio);
    expect(html).not.toContain('<img');
    expect(html).toContain('&quot;&gt;&lt;img src=x&gt;-h0001');
  });
});
