import { describe, expect, test } from 'vitest';

import { dataset } from './dataset';
import { marketMapRows, summarizeAttainment, type MarketMapRow } from './map';

const LATEST = dataset.meta.latestPeriod;
const GERMANY_SERIES_ATTAINMENT_PCT = 92.24;
const PERCENT_PRECISION = 2;
const ABOVE_TARGET_PCT = 101;
const BELOW_TARGET_PCT = 90;
const TOP_PCT = 108;

describe('marketMapRows', () => {
  test('returns one row per market', () => {
    expect(marketMapRows(dataset, LATEST, null)).toHaveLength(dataset.markets.length);
  });

  test('takes attainment from the series sum, not the precomputed kpi', () => {
    const germany = marketMapRows(dataset, LATEST, null).find((row) => row.id === 'de');
    expect(germany?.attainmentPct).toBeCloseTo(GERMANY_SERIES_ATTAINMENT_PCT, PERCENT_PRECISION);
    expect(germany?.regionName).toBe('Europe');
    expect(germany?.statusKpi).toEqual({ forecastAttainmentPct: 92, growthPct: -9.7 });
  });

  test('narrows the figures to one product', () => {
    const all = marketMapRows(dataset, LATEST, null);
    const one = marketMapRows(dataset, LATEST, 'veltrix');
    expect(one[0]?.revenue).toBeLessThan(all[0]?.revenue ?? 0);
  });
});

describe('summarizeAttainment', () => {
  const row = (id: string, attainmentPct: number): MarketMapRow => ({
    id,
    name: id,
    regionName: 'Europe',
    revenue: 1,
    growthPct: 0,
    attainmentPct,
    statusKpi: { forecastAttainmentPct: attainmentPct, growthPct: 0 },
  });

  test('finds the extremes and counts markets below target', () => {
    const summary = summarizeAttainment([
      row('a', ABOVE_TARGET_PCT),
      row('b', BELOW_TARGET_PCT),
      row('c', TOP_PCT),
    ]);
    expect(summary?.highest.id).toBe('c');
    expect(summary?.lowest.id).toBe('b');
    expect(summary?.belowTarget).toBe(1);
  });

  test('returns null without rows', () => {
    expect(summarizeAttainment([])).toBeNull();
  });
});
