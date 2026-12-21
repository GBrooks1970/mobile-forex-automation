import { describe, expect, it } from 'vitest';
import { createFeed } from '../../src/core/feed.js';
import { MVP_PAIRS } from '../../src/core/types.js';
import { renderWatchlist } from '../../src/ui/watchlist.js';

describe('renderWatchlist', () => {
  it('renders all five MVP pairs without high-frequency aria-live price regions', () => {
    const html = renderWatchlist(createFeed(42));
    for (const pair of MVP_PAIRS) {
      expect(html).toContain(`data-testid="watch-row-${pair}"`);
      expect(html).toContain(`data-testid="watch-price-${pair}"`);
    }
    expect(html).not.toContain('aria-live');
    expect(html).not.toContain('aria-atomic');
  });
});
