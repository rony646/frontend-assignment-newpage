import { describe, expect, it } from 'vitest';

import { PORTFOLIO, sumSeries } from './aggregate';
import { dataset } from './dataset';
import { largestDrop, timeSeriesPoints, type TimeSeriesPoint } from './time-series';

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
