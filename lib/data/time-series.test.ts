import { describe, expect, it } from 'vitest';

import { PORTFOLIO, sumSeries } from './aggregate';
import { dataset } from './dataset';
import {
  largestDrop,
  marketAnomalies,
  timeSeriesPoints,
  type TimeSeriesPoint,
} from './time-series';

const GERMANY = { ...PORTFOLIO, marketId: 'de' };
const GERMANY_DIP = '2026-03';
const GERMANY_DIP_PREVIOUS = '2026-02';
const GERMANY_DIP_PCT = -27.2;
const PORTFOLIO_DIP = '2025-12';
const PERCENT_PRECISION = 1;
const PERCENT_SCALE = 100;
const LOW = 1;
const HIGH = 2;

function point(period: string, actual: number): TimeSeriesPoint {
  return { period, actual, forecast: actual, priorYear: actual, gap: 0, gapPct: 0 };
}

describe('timeSeriesPoints', () => {
  it('builds actual, forecast and prior year for every month of a market', () => {
    const points = timeSeriesPoints(dataset, GERMANY);
    expect(points.map((entry) => entry.period)).toEqual(dataset.meta.periods);

    const dip = points.find((entry) => entry.period === GERMANY_DIP);
    const totals = sumSeries(dataset, GERMANY, GERMANY_DIP);
    expect(dip).toMatchObject({
      actual: totals.actual,
      forecast: totals.forecast,
      priorYear: totals.priorYear,
      gap: totals.actual - totals.forecast,
    });
  });

  it('reports the gap to forecast as a percent of forecast', () => {
    for (const entry of timeSeriesPoints(dataset, GERMANY)) {
      expect(entry.gapPct).toBeCloseTo((entry.actual / entry.forecast - 1) * PERCENT_SCALE);
    }
  });
});

describe('largestDrop', () => {
  it('lands on the March 2026 dip for Germany', () => {
    const drop = largestDrop(timeSeriesPoints(dataset, GERMANY));
    expect(drop?.period).toBe(GERMANY_DIP);
    expect(drop?.previousPeriod).toBe(GERMANY_DIP_PREVIOUS);
    expect(drop?.changePct).toBeCloseTo(GERMANY_DIP_PCT, PERCENT_PRECISION);
  });

  it('finds the worst month for the whole portfolio', () => {
    expect(largestDrop(timeSeriesPoints(dataset, PORTFOLIO))?.period).toBe(PORTFOLIO_DIP);
  });

  it('returns nothing when revenue never falls', () => {
    expect(largestDrop([point('2025-01', LOW), point('2025-02', HIGH)])).toBeNull();
  });
});

describe('marketAnomalies', () => {
  it('reads the anomalies the dataset records for the selected market', () => {
    expect(marketAnomalies(dataset, { ...PORTFOLIO, marketId: 'de' })).toEqual([
      { period: '2026-03', type: 'dip', note: 'Revenue fell 27% versus the prior month.' },
    ]);
  });

  it('keeps them when a product is selected inside the market', () => {
    const scope = { ...PORTFOLIO, marketId: 'de', productId: 'veltrix' };
    expect(marketAnomalies(dataset, scope).map((anomaly) => anomaly.period)).toEqual(['2026-03']);
  });

  it('returns none for a market without recorded anomalies', () => {
    expect(marketAnomalies(dataset, { ...PORTFOLIO, marketId: 'jp' })).toEqual([]);
  });

  it('returns none above the market level', () => {
    expect(marketAnomalies(dataset, PORTFOLIO)).toEqual([]);
    expect(marketAnomalies(dataset, { ...PORTFOLIO, regionId: 'eu' })).toEqual([]);
  });

  it('drops an anomaly outside the periods in the data', () => {
    const market = dataset.markets.find((entry) => entry.id === 'de');
    if (!market) {
      throw new Error('Germany is missing from the dataset');
    }
    const outside = { period: '1999-01', type: 'dip', note: 'Out of range.' };
    const patched = {
      ...dataset,
      markets: [{ ...market, kpis: { ...market.kpis, anomalies: [outside] } }],
    };
    expect(marketAnomalies(patched, { ...PORTFOLIO, marketId: 'de' })).toEqual([]);
  });
});
