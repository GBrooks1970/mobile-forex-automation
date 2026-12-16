import { describe, expect, it } from 'vitest';
import { MAX_VOLUME_LOTS2 } from '../../src/core/types.js';
import { validateClose, validateOpen, type OpenOrderInput } from '../../src/core/validate.js';

const validBuy: OpenOrderInput = {
  currencyPair: 'GBP/USD',
  tradeDirection: 'BUY',
  volumeLots2: 50,
  entryPricePts: 125_000,
  stopLossPts: 124_500,
  takeProfitPts: 125_800,
};

function rules(violations: { rule: string }[]): string[] {
  return violations.map((v) => v.rule).sort();
}

describe('validateOpen (PRS integrity rules)', () => {
  it('accepts a well-formed BUY with SL below and TP above entry', () => {
    expect(validateOpen(validBuy)).toEqual([]);
  });

  it('accepts null SL/TP (both optional)', () => {
    expect(validateOpen({ ...validBuy, stopLossPts: null, takeProfitPts: null })).toEqual([]);
  });

  it('rejects zero and negative volume', () => {
    expect(rules(validateOpen({ ...validBuy, volumeLots2: 0 }))).toContain('volume-positive');
    expect(rules(validateOpen({ ...validBuy, volumeLots2: -10 }))).toContain('volume-positive');
  });

  it('accepts the maximum and rejects larger or inexact integer representations', () => {
    expect(validateOpen({ ...validBuy, volumeLots2: MAX_VOLUME_LOTS2 })).toEqual([]);
    expect(rules(validateOpen({ ...validBuy, volumeLots2: MAX_VOLUME_LOTS2 + 1 }))).toContain(
      'volume-maximum',
    );
    expect(
      rules(validateOpen({ ...validBuy, volumeLots2: Number.MAX_SAFE_INTEGER + 1 })),
    ).toContain('volume-safe-integer');
    expect(rules(validateOpen({ ...validBuy, volumeLots2: 1.5 }))).toContain(
      'volume-safe-integer',
    );
  });

  it('rejects an unknown pair', () => {
    expect(rules(validateOpen({ ...validBuy, currencyPair: 'XAU/USD' }))).toContain('pair-known');
  });

  it('BUY: rejects TP at/below entry and SL at/above entry (boundary = entry itself)', () => {
    expect(rules(validateOpen({ ...validBuy, takeProfitPts: 125_000 }))).toContain('tp-side');
    expect(rules(validateOpen({ ...validBuy, stopLossPts: 125_000 }))).toContain('sl-side');
  });

  it('SELL: enforces the strict inverse', () => {
    const sell: OpenOrderInput = {
      ...validBuy,
      tradeDirection: 'SELL',
      stopLossPts: 125_800,
      takeProfitPts: 124_500,
    };
    expect(validateOpen(sell)).toEqual([]);
    expect(rules(validateOpen({ ...sell, takeProfitPts: 124_900 }))).toEqual([]); // genuinely below entry
    expect(rules(validateOpen({ ...sell, takeProfitPts: 125_000 }))).toContain('tp-side'); // equal = rejected (strict)
    expect(rules(validateOpen({ ...sell, takeProfitPts: 125_800 }))).toContain('tp-side');
    expect(rules(validateOpen({ ...sell, stopLossPts: 124_000 }))).toContain('sl-side');
  });

  it('rejects negative, fractional, NaN, and unsafe-integer entry, SL, and TP prices', () => {
    expect(rules(validateOpen({ ...validBuy, entryPricePts: Number.NaN }))).toContain(
      'entry-positive',
    );
    expect(
      rules(validateOpen({ ...validBuy, entryPricePts: Number.MAX_SAFE_INTEGER + 1 })),
    ).toContain('entry-positive');
    expect(
      rules(validateOpen({ ...validBuy, stopLossPts: -100, takeProfitPts: Number.NaN })),
    ).toEqual(['sl-positive', 'tp-positive']);
    expect(rules(validateOpen({ ...validBuy, stopLossPts: 124_500.5 }))).toContain('sl-positive');
    expect(rules(validateOpen({ ...validBuy, takeProfitPts: -50 }))).toContain('tp-positive');
  });
});

describe('validateClose', () => {
  it('accepts closed_at equal to opened_at (boundary is inclusive)', () => {
    expect(validateClose({ openedAtMs: 1_000 }, 125_100, 1_000)).toEqual([]);
  });

  it('rejects closed_at before opened_at', () => {
    expect(rules(validateClose({ openedAtMs: 1_000 }, 125_100, 999))).toContain(
      'closed-after-opened',
    );
  });

  it('rejects non-finite, fractional, or unsafe-integer timestamps', () => {
    expect(rules(validateClose({ openedAtMs: 1_000 }, 125_100, Number.NaN))).toContain(
      'timestamp-safe-integer',
    );
    expect(rules(validateClose({ openedAtMs: 1_000 }, 125_100, Number.POSITIVE_INFINITY))).toContain(
      'timestamp-safe-integer',
    );
    expect(rules(validateClose({ openedAtMs: Number.NaN }, 125_100, 2_000))).toContain(
      'timestamp-safe-integer',
    );
  });

  it('rejects a non-positive or non-safe-integer exit price', () => {
    expect(rules(validateClose({ openedAtMs: 0 }, 0, 1))).toContain('exit-positive');
    expect(rules(validateClose({ openedAtMs: 0 }, -10, 1))).toContain('exit-positive');
    expect(rules(validateClose({ openedAtMs: 0 }, Number.NaN, 1))).toContain('exit-positive');
    expect(rules(validateClose({ openedAtMs: 0 }, Number.MAX_SAFE_INTEGER + 1, 1))).toContain(
      'exit-positive',
    );
  });
});
