import { describe, expect, it } from 'vitest';

import { dataset } from './dataset';
import {
  attainmentPct,
  countKpiStatuses,
  growthPct,
  monthlySeries,
  PORTFOLIO,
  sumSeries,
  topMoversByGrowth,
} from './aggregate';

const LATEST = '2026-05';
const GERMANY_DIP = '2026-03';
const PERCENT_PRECISION = 1;
const PERIOD_COUNT = 24;
const MOVER_LIMIT = 3;
const PORTFOLIO_LATEST_REVENUE = 22_850_419;
const GERMANY_DIP_REVENUE = 1_211_930;
const PORTFOLIO_GROWTH_PCT = 7.3;
const PORTFOLIO_ATTAINMENT_PCT = 100.4;
const EUROPE_LATEST = { actual: 7_057_380, forecast: 7_398_806, priorYear: 6_937_825, units: 32_030 };
const EUROPE_GROWTH_PCT = 1.7;
const EUROPE_ATTAINMENT_PCT = 95.4;
const GERMANY_DIP_GROWTH_PCT = -31.0;
const GERMANY_DIP_ATTAINMENT_PCT = 92.2;

const germany = { ...PORTFOLIO, marketId: 'de' };
const europe = { ...PORTFOLIO, regionId: 'eu' };

describe('sumSeries', () => {
  it('totals the portfolio at the latest period', () => {
    expect(sumSeries(dataset, PORTFOLIO, LATEST).actual).toBe(PORTFOLIO_LATEST_REVENUE);
  });

  it('totals Germany at its March dip', () => {
    expect(sumSeries(dataset, germany, GERMANY_DIP).actual).toBe(GERMANY_DIP_REVENUE);
  });

  it('totals Europe at the latest period', () => {
    expect(sumSeries(dataset, europe, LATEST)).toEqual(EUROPE_LATEST);
  });

  it('totals a region as the sum of its markets', () => {
    const marketTotal = dataset.markets
      .filter((market) => market.regionId === europe.regionId)
      .reduce(
        (sum, market) =>
          sum + sumSeries(dataset, { ...PORTFOLIO, marketId: market.id }, LATEST).actual,
        0,
      );

    expect(sumSeries(dataset, europe, LATEST).actual).toBe(marketTotal);
  });

  it('narrows a market to one product', () => {
    const veltrix = sumSeries(dataset, { ...germany, productId: 'veltrix' }, LATEST);
    const allProducts = sumSeries(dataset, germany, LATEST);

    expect(veltrix.actual).toBeGreaterThan(0);
    expect(veltrix.actual).toBeLessThan(allProducts.actual);
  });

  it('returns zeros for a period outside the data', () => {
    expect(sumSeries(dataset, PORTFOLIO, '2020-01')).toEqual({
      actual: 0,
      forecast: 0,
      priorYear: 0,
      units: 0,
    });
  });
});

describe('growthPct and attainmentPct', () => {
  const portfolio = sumSeries(dataset, PORTFOLIO, LATEST);

  it('gives the portfolio growth year on year', () => {
    expect(growthPct(portfolio)).toBeCloseTo(PORTFOLIO_GROWTH_PCT, PERCENT_PRECISION);
  });

  it('gives the portfolio forecast attainment', () => {
    expect(attainmentPct(portfolio)).toBeCloseTo(PORTFOLIO_ATTAINMENT_PCT, PERCENT_PRECISION);
  });

  it('gives Europe a small gain that still misses forecast', () => {
    const europeLatest = sumSeries(dataset, europe, LATEST);

    expect(growthPct(europeLatest)).toBeCloseTo(EUROPE_GROWTH_PCT, PERCENT_PRECISION);
    expect(attainmentPct(europeLatest)).toBeCloseTo(EUROPE_ATTAINMENT_PCT, PERCENT_PRECISION);
  });

  it('gives Germany a steep fall at its March dip', () => {
    const germanyDip = sumSeries(dataset, germany, GERMANY_DIP);

    expect(growthPct(germanyDip)).toBeCloseTo(GERMANY_DIP_GROWTH_PCT, PERCENT_PRECISION);
    expect(attainmentPct(germanyDip)).toBeCloseTo(GERMANY_DIP_ATTAINMENT_PCT, PERCENT_PRECISION);
  });

  it('returns zero instead of dividing by zero', () => {
    const empty = { actual: 0, forecast: 0, priorYear: 0, units: 0 };

    expect(growthPct(empty)).toBe(0);
    expect(attainmentPct(empty)).toBe(0);
  });
});

describe('monthlySeries', () => {
  const series = monthlySeries(dataset, germany);

  it('covers every period in order', () => {
    expect(series).toHaveLength(PERIOD_COUNT);
    expect(series.map((point) => point.period)).toEqual(dataset.meta.periods);
  });

  it('matches the single-period total', () => {
    const march = series.find((point) => point.period === GERMANY_DIP);

    expect(march?.actual).toBe(GERMANY_DIP_REVENUE);
  });
});

describe('countKpiStatuses', () => {
  it('counts the portfolio statuses', () => {
    expect(countKpiStatuses(dataset)).toEqual({ on_track: 7, at_risk: 4, off_track: 2 });
  });

  it('counts one region', () => {
    expect(countKpiStatuses(dataset, 'eu')).toEqual({ on_track: 0, at_risk: 3, off_track: 2 });
  });
});

describe('topMoversByGrowth', () => {
  it('ranks markets by the size of their growth, in either direction', () => {
    const movers = topMoversByGrowth(dataset, LATEST, MOVER_LIMIT);

    expect(movers.map((mover) => mover.market.id)).toEqual(['cn', 'fr', 'ca']);
  });

  it('keeps the sign of a decline', () => {
    const germanyMover = topMoversByGrowth(dataset, LATEST, dataset.markets.length).find(
      (mover) => mover.market.id === 'de',
    );

    expect(germanyMover?.growthPct).toBeLessThan(0);
  });
});
