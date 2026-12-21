import { describe, expect, it } from 'vitest';
import { Portfolio } from '../../src/app/portfolio.js';
import { createFeed } from '../../src/core/feed.js';
import { renderPositions } from '../../src/ui/positions.js';

describe('renderPositions', () => {
  it('renders a non-empty visually hidden Actions column header and empty placeholder', () => {
    const html = renderPositions(new Portfolio('demo-abc12345', 1_000_000), createFeed(42));
    expect(html).toContain('data-testid="positions-empty"');
    expect(html).toContain('class="table-scroll"');
    expect(html).toContain('<th scope="col"><span class="sr-only">Actions</span></th>');
    expect(html).not.toMatch(/<th\b[^>]*>\s*<\/th>/);
  });

  it('renders mobile data-labels and contextual aria-label on Close buttons', () => {
    const feed = createFeed(42);
    const portfolio = new Portfolio('demo-abc12345', 1_000_000);
    portfolio.open({ currencyPair: 'GBP/USD', tradeDirection: 'BUY', volumeLots2: 10 }, 125_000, 1);

    const html = renderPositions(portfolio, feed);
    expect(html).toContain('data-label="Pair"');
    expect(html).toContain('data-label="Action"');
    expect(html).toContain('aria-label="Close position demo-abc12345-t0001 for GBP/USD"');
  });

  it('escapes special characters in interpolated trade identifiers (defence in depth)', () => {
    const feed = createFeed(42);
    const portfolio = new Portfolio('"><img src=x>', 1_000_000);
    portfolio.open({ currencyPair: 'GBP/USD', tradeDirection: 'BUY', volumeLots2: 10 }, 125_000, 1);

    const html = renderPositions(portfolio, feed);
    expect(html).not.toContain('<img');
    expect(html).toContain('&quot;&gt;&lt;img src=x&gt;-t0001');
  });
});
