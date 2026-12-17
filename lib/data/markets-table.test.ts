import { describe, expect, it } from 'vitest';

import { PORTFOLIO } from './aggregate';
import { dataset } from './dataset';
import { marketRows, sortMarketRows } from './markets-table';

const LATEST = '2026-05';
const MARKET_COUNT = 13;
const EUROPE_MARKET_COUNT = 5;
const PERCENT_PRECISION = 1;
const GERMANY_REVENUE = 1_676_586;
const GERMANY_TARGET = 1_817_644;
const GERMANY_ATTAINMENT_PCT = 92.2;
const GERMANY_GROWTH_PCT = -9.7;

const europe = { ...PORTFOLIO, regionId: 'eu' };

function ids(rows: { marketId: string }[]) {
  return rows.map((row) => row.marketId);
}

describe('marketRows', () => {
  it('lists every market in the portfolio', () => {
    expect(marketRows(dataset, PORTFOLIO, LATEST)).toHaveLength(MARKET_COUNT);
  });

  it('lists the region when a market is selected inside it', () => {
    const rows = marketRows(dataset, { ...europe, marketId: 'de' }, LATEST);
    expect(rows).toHaveLength(EUROPE_MARKET_COUNT);
  });

  it('sums revenue, target, attainment and growth from the series', () => {
    const germany = marketRows(dataset, europe, LATEST).find((row) => row.marketId === 'de');
    expect(germany).toMatchObject({
      revenue: GERMANY_REVENUE,
      target: GERMANY_TARGET,
      statusKpi: { forecastAttainmentPct: 92, growthPct: -9.7 },
    });
    expect(germany?.attainmentPct).toBeCloseTo(GERMANY_ATTAINMENT_PCT, PERCENT_PRECISION);
    expect(germany?.growthPct).toBeCloseTo(GERMANY_GROWTH_PCT, PERCENT_PRECISION);
  });
});

describe('sortMarketRows', () => {
  const rows = marketRows(dataset, europe, LATEST);

  it('sorts by share, highest first', () => {
    expect(ids(sortMarketRows(rows, 'share', 'desc'))).toEqual(['it', 'fr', 'es', 'gb', 'de']);
  });

  it('sorts by share, lowest first', () => {
    expect(ids(sortMarketRows(rows, 'share', 'asc'))).toEqual(['de', 'gb', 'es', 'fr', 'it']);
  });

  it('sorts by growth, lowest first', () => {
    expect(ids(sortMarketRows(rows, 'growth', 'asc'))).toEqual(['de', 'es', 'it', 'gb', 'fr']);
  });

  it('sorts by growth, highest first', () => {
    expect(ids(sortMarketRows(rows, 'growth', 'desc'))).toEqual(['fr', 'gb', 'it', 'es', 'de']);
  });

  it('sorts by market name', () => {
    expect(ids(sortMarketRows(rows, 'market', 'asc'))).toEqual(['fr', 'de', 'it', 'es', 'gb']);
  });

  it('leaves the input order alone', () => {
    const before = ids(rows);
    sortMarketRows(rows, 'revenue', 'asc');
    expect(ids(rows)).toEqual(before);
  });
});
