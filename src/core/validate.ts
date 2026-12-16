// Trade validation rules (MF-02) — the PRS "Data Integrity & Validation Rules"
// as pure predicates. Each returns a list of violations (empty = valid), so the
// UI and the tests share one source of truth for what is legal.

import { MAX_VOLUME_LOTS2, MVP_PAIRS, type OpenTrade, type TradeDirection } from './types.js';

export interface Violation {
  rule: string;
  message: string;
}

export interface OpenOrderInput {
  currencyPair: string;
  tradeDirection: TradeDirection;
  volumeLots2: number;
  entryPricePts: number;
  stopLossPts: number | null;
  takeProfitPts: number | null;
}

function isPositiveSafeInt(value: number): boolean {
  return Number.isSafeInteger(value) && value > 0;
}

/** PRS rules for opening: pair known; volume > 0; positive safe-integer prices; SL/TP on the correct side. */
export function validateOpen(input: OpenOrderInput): Violation[] {
  const violations: Violation[] = [];

  if (!(MVP_PAIRS as readonly string[]).includes(input.currencyPair)) {
    violations.push({
      rule: 'pair-known',
      message: `currency_pair must be one of the MVP pairs (got "${input.currencyPair}")`,
    });
  }

  if (!Number.isSafeInteger(input.volumeLots2)) {
    violations.push({
      rule: 'volume-safe-integer',
      message: 'volume_lots must be an exact whole number of lot hundredths',
    });
  } else if (input.volumeLots2 <= 0) {
    violations.push({
      rule: 'volume-positive',
      message: 'volume_lots must be greater than zero',
    });
  } else if (input.volumeLots2 > MAX_VOLUME_LOTS2) {
    violations.push({
      rule: 'volume-maximum',
      message: `volume_lots must not exceed ${(MAX_VOLUME_LOTS2 / 100).toFixed(2)} lots`,
    });
  }

  const entryValid = isPositiveSafeInt(input.entryPricePts);
  if (!entryValid) {
    violations.push({
      rule: 'entry-positive',
      message: 'entry_price must be a positive price',
    });
  }

  const { tradeDirection: dir, entryPricePts: entry, stopLossPts: sl, takeProfitPts: tp } = input;
  const slValid = sl === null || isPositiveSafeInt(sl);
  if (!slValid) {
    violations.push({
      rule: 'sl-positive',
      message: 'stop_loss must be a positive price',
    });
  }

  const tpValid = tp === null || isPositiveSafeInt(tp);
  if (!tpValid) {
    violations.push({
      rule: 'tp-positive',
      message: 'take_profit must be a positive price',
    });
  }

  if (entryValid) {
    if (dir === 'BUY') {
      if (tp !== null && tpValid && tp <= entry) {
        violations.push({ rule: 'tp-side', message: 'BUY: take_profit must be greater than entry_price' });
      }
      if (sl !== null && slValid && sl >= entry) {
        violations.push({ rule: 'sl-side', message: 'BUY: stop_loss must be less than entry_price' });
      }
    } else {
      if (tp !== null && tpValid && tp >= entry) {
        violations.push({ rule: 'tp-side', message: 'SELL: take_profit must be less than entry_price' });
      }
      if (sl !== null && slValid && sl <= entry) {
        violations.push({ rule: 'sl-side', message: 'SELL: stop_loss must be greater than entry_price' });
      }
    }
  }

  return violations;
}

/** PRS rules for closing: exit positive safe integer; finite safe-integer timestamps with closed_at >= opened_at. */
export function validateClose(
  trade: Pick<OpenTrade, 'openedAtMs'>,
  exitPricePts: number,
  closedAtMs: number,
): Violation[] {
  const violations: Violation[] = [];

  if (!isPositiveSafeInt(exitPricePts)) {
    violations.push({ rule: 'exit-positive', message: 'exit_price must be a positive price' });
  }

  if (!Number.isSafeInteger(trade.openedAtMs) || !Number.isSafeInteger(closedAtMs)) {
    violations.push({
      rule: 'timestamp-safe-integer',
      message: 'opened_at and closed_at must be finite integer timestamps',
    });
  } else if (closedAtMs < trade.openedAtMs) {
    violations.push({
      rule: 'closed-after-opened',
      message: 'closed_at must be at or after opened_at',
    });
  }

  return violations;
}
