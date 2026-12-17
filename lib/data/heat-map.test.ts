import { describe, expect, it } from 'vitest';

import { attainmentPct, PORTFOLIO, sumSeries } from './aggregate';
import { dataset } from './dataset';
import { attainmentGrid, HEAT_MAP_MONTHS, heatMapPeriods } from './heat-map';

const { periods } = dataset.meta;
const GERMANY_DIP = '2026-03';
const OLD_PERIOD = '2025-01';
const EARLIEST = '2024-06';
const PERCENT_PRECISION = 1;
const GERMANY_DIP_ATTAINMENT_PCT = 92.2;

describe('heatMapPeriods', () => {
  it('shows the latest twelve months when the selection is inside them', () => {
    expect(heatMapPeriods(periods, GERMANY_DIP)).toEqual(periods.slice(-HEAT_MAP_MONTHS));
  });

  it('moves back to twelve months that hold an older selection', () => {
    const window = heatMapPeriods(periods, OLD_PERIOD);
    expect(window).toHaveLength(HEAT_MAP_MONTHS);
    expect(window).toContain(OLD_PERIOD);
  });

  it('starts at the first month when the selection is near the start', () => {
    expect(heatMapPeriods(periods, EARLIEST)[0]).toBe(EARLIEST);
  });
});

describe('attainmentGrid', () => {
  it('gives the same attainment the aggregates give for a market and month', () => {
    const grid = attainmentGrid(dataset, { ...PORTFOLIO, regionId: 'eu' }, GERMANY_DIP);
    const cell = grid.rows
      .find((row) => row.marketId === 'de')
      ?.cells.find((entry) => entry.period === GERMANY_DIP);
    const germany = sumSeries(dataset, { ...PORTFOLIO, marketId: 'de' }, GERMANY_DIP);
    expect(cell?.attainmentPct).toBe(attainmentPct(germany));
    expect(cell?.attainmentPct).toBeCloseTo(GERMANY_DIP_ATTAINMENT_PCT, PERCENT_PRECISION);
  });
});
