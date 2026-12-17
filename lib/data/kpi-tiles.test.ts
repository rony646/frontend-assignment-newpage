import { describe, expect, it } from 'vitest';

import { PORTFOLIO } from './aggregate';
import { dataset } from './dataset';
import { kpiTiles, TREND_MONTHS } from './kpi-tiles';

const MAY_2026 = '2026-05';
const PRECISION = 2;
const ONE_DECIMAL = 1;

const MAY_2026_PORTFOLIO = {
  revenue: 22_850_419,
  attainmentPct: 100.45,
  growthPct: 7.31,
};

const APRIL_2026_PORTFOLIO = {
  revenue: 22_085_346,
  attainmentPct: 100.09,
  growthPct: 6.13,
};

const MAY_2025_PORTFOLIO = {
  revenue: 21_294_644,
  growthPct: 5.01,
};

const MAY_2026_GERMANY = {
  attainmentPct: 92.2,
  growthPct: -9.7,
};

const MONTHS_SINCE_DATA_START = 3;
const EUROPE_MARKETS = 5;

describe('kpiTiles', () => {
  it('pins the portfolio figures for May 2026 against the prior month', () => {
    const tiles = kpiTiles(dataset, PORTFOLIO, MAY_2026, 'prior-month');
    expect(tiles.comparisonPeriod).toBe('2026-04');
    expect(tiles.revenue.value).toBe(MAY_2026_PORTFOLIO.revenue);
    expect(tiles.revenue.previous).toBe(APRIL_2026_PORTFOLIO.revenue);
    expect(tiles.attainment.value).toBeCloseTo(MAY_2026_PORTFOLIO.attainmentPct, PRECISION);
    expect(tiles.attainment.previous).toBeCloseTo(APRIL_2026_PORTFOLIO.attainmentPct, PRECISION);
    expect(tiles.growth.value).toBeCloseTo(MAY_2026_PORTFOLIO.growthPct, PRECISION);
    expect(tiles.growth.previous).toBeCloseTo(APRIL_2026_PORTFOLIO.growthPct, PRECISION);
  });

  it('moves the deltas when the comparison period changes', () => {
    const tiles = kpiTiles(dataset, PORTFOLIO, MAY_2026, 'prior-year');
    expect(tiles.comparisonPeriod).toBe('2025-05');
    expect(tiles.revenue.previous).toBe(MAY_2025_PORTFOLIO.revenue);
    expect(tiles.growth.previous).toBeCloseTo(MAY_2025_PORTFOLIO.growthPct, PRECISION);
  });

  it('keeps twelve months of trend ending at the selected period', () => {
    const tiles = kpiTiles(dataset, PORTFOLIO, MAY_2026, 'prior-month');
    expect(tiles.revenue.trend).toHaveLength(TREND_MONTHS);
    expect(tiles.revenue.trend.at(-1)).toBe(tiles.revenue.value);
  });

  it('has no comparison before the data starts', () => {
    const tiles = kpiTiles(dataset, PORTFOLIO, '2024-08', 'prior-year');
    expect(tiles.comparisonPeriod).toBeNull();
    expect(tiles.revenue.previous).toBeNull();
    expect(tiles.revenue.trend).toHaveLength(MONTHS_SINCE_DATA_START);
  });

  it('narrows the figures to a single market', () => {
    const germany = kpiTiles(dataset, { ...PORTFOLIO, marketId: 'de' }, MAY_2026, 'prior-month');
    expect(germany.growth.value).toBeCloseTo(MAY_2026_GERMANY.growthPct, ONE_DECIMAL);
    expect(germany.attainment.value).toBeCloseTo(MAY_2026_GERMANY.attainmentPct, ONE_DECIMAL);
  });

  it('reads attention from the latest status of the markets in the region', () => {
    const europe = kpiTiles(dataset, { ...PORTFOLIO, regionId: 'eu' }, '2025-01', 'prior-month');
    expect(europe.attention.period).toBe(MAY_2026);
    expect(europe.attention.comparisonPeriod).toBe('2026-04');
    expect(europe.attention.markets).toHaveLength(EUROPE_MARKETS);
    expect(europe.attention.markets[0]?.trend).toHaveLength(TREND_MONTHS);
  });
});
