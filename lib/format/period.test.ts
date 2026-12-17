import { describe, expect, test } from 'vitest';
import { formatMonth, formatPeriod } from './period';

describe('formatPeriod', () => {
  test('turns a YYYY-MM period into a short month label', () => {
    expect(formatPeriod('2026-05')).toBe('May 2026');
  });

  test('keeps January in its own year', () => {
    expect(formatPeriod('2025-01')).toBe('Jan 2025');
  });

  test('rejects a malformed period', () => {
    expect(() => formatPeriod('2026-13')).toThrow(RangeError);
  });
});

describe('formatMonth', () => {
  test('keeps only the short month name', () => {
    expect(formatMonth('2026-03')).toBe('Mar');
  });
});
