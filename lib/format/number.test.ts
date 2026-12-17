import { describe, expect, test } from 'vitest';
import {
  formatCompactCurrency,
  formatCompactNumber,
  formatCurrency,
  formatPercent,
  formatSignedCount,
  formatSignedPercent,
  formatSignedPoints,
} from './number';

const CURRENCY = 'USD';
const OTHER_CURRENCY = 'EUR';
const PORTFOLIO_REVENUE = 22_850_419;
const JUST_UNDER_A_MILLION = 999_999;
const ONE_MILLION = 1_000_000;
const OVER_A_BILLION = 1_234_567_890;
const NEGATIVE_REVENUE = -2_500_000;
const UNITS = 5_443;
const SHARE = 8.8;
const GROWTH = 7.3;
const DECLINE = -9.7;
const DECLINE_WITH_EXTRA_DECIMALS = -9.66;
const ROUNDS_TO_ZERO = -0.04;

describe('formatCompactCurrency', () => {
  test('compacts a value over a million to one decimal', () => {
    expect(formatCompactCurrency(PORTFOLIO_REVENUE, CURRENCY)).toBe('$22.9M');
  });

  test('keeps a value just under a million in full', () => {
    expect(formatCompactCurrency(JUST_UNDER_A_MILLION, CURRENCY)).toBe('$999,999');
  });

  test('compacts from exactly one million', () => {
    expect(formatCompactCurrency(ONE_MILLION, CURRENCY)).toBe('$1M');
  });

  test('compacts a value over a billion', () => {
    expect(formatCompactCurrency(OVER_A_BILLION, CURRENCY)).toBe('$1.2B');
  });

  test('compacts a negative value by its magnitude', () => {
    expect(formatCompactCurrency(NEGATIVE_REVENUE, CURRENCY)).toBe('-$2.5M');
  });

  test('renders zero', () => {
    expect(formatCompactCurrency(0, CURRENCY)).toBe('$0');
  });

  test('uses the currency it is given', () => {
    expect(formatCompactCurrency(PORTFOLIO_REVENUE, OTHER_CURRENCY)).toBe('€22.9M');
  });
});

describe('formatCurrency', () => {
  test('renders the full value with grouping and no decimals', () => {
    expect(formatCurrency(PORTFOLIO_REVENUE, CURRENCY)).toBe('$22,850,419');
  });
});

describe('formatCompactNumber', () => {
  test('compacts thousands', () => {
    expect(formatCompactNumber(UNITS)).toBe('5.4K');
  });

  test('renders zero', () => {
    expect(formatCompactNumber(0)).toBe('0');
  });
});

describe('formatPercent', () => {
  test('renders a percentage value with one decimal', () => {
    expect(formatPercent(SHARE)).toBe('8.8%');
  });

  test('renders zero with one decimal', () => {
    expect(formatPercent(0)).toBe('0.0%');
  });
});

describe('formatSignedPercent', () => {
  test('marks positive growth with a plus sign', () => {
    expect(formatSignedPercent(GROWTH)).toBe('+7.3%');
  });

  test('keeps the sign of a negative growth', () => {
    expect(formatSignedPercent(DECLINE)).toBe('-9.7%');
  });

  test('rounds a negative growth to one decimal', () => {
    expect(formatSignedPercent(DECLINE_WITH_EXTRA_DECIMALS)).toBe('-9.7%');
  });

  test('renders zero without a sign', () => {
    expect(formatSignedPercent(0)).toBe('0.0%');
  });

  test('drops the sign when a value rounds to zero', () => {
    expect(formatSignedPercent(ROUNDS_TO_ZERO)).toBe('0.0%');
  });
});

const SMALL_GAIN_POINTS = 1.18;
const SMALL_LOSS_POINTS = -0.34;
const TWO_MORE = 2;

describe('formatSignedPoints', () => {
  test('signs a change in percentage points', () => {
    expect(formatSignedPoints(SMALL_GAIN_POINTS)).toBe('+1.2 pts');
    expect(formatSignedPoints(SMALL_LOSS_POINTS)).toBe('-0.3 pts');
    expect(formatSignedPoints(0)).toBe('0.0 pts');
  });
});

describe('formatSignedCount', () => {
  test('signs a change in a count', () => {
    expect(formatSignedCount(TWO_MORE)).toBe('+2');
    expect(formatSignedCount(-1)).toBe('-1');
    expect(formatSignedCount(0)).toBe('0');
  });
});
