import type { Dataset, Period } from '@/lib/schemas/dataset';

import { attainmentPct, sumSeries, type Scope } from './aggregate';
import { marketsInScope } from './markets-table';

export const HEAT_MAP_MONTHS = 12;

export type HeatMapCell = {
  period: Period;
  attainmentPct: number;
};

export type HeatMapRow = {
  marketId: string;
  name: string;
  cells: HeatMapCell[];
};

export type HeatMapGrid = {
  periods: Period[];
  rows: HeatMapRow[];
};

export function heatMapPeriods(periods: readonly Period[], selected: Period): Period[] {
  const latestWindow = periods.slice(-HEAT_MAP_MONTHS);
  if (latestWindow.includes(selected)) {
    return latestWindow;
  }
  const end = periods.indexOf(selected) + 1;
  return periods.slice(Math.max(0, end - HEAT_MAP_MONTHS), Math.max(end, HEAT_MAP_MONTHS));
}

export function attainmentGrid(dataset: Dataset, scope: Scope, selected: Period): HeatMapGrid {
  const periods = heatMapPeriods(dataset.meta.periods, selected);
  const rows = marketsInScope(dataset, scope).map((market) => ({
    marketId: market.id,
    name: market.name,
    cells: periods.map((period) => ({
      period,
      attainmentPct: attainmentPct(sumSeries(dataset, { ...scope, marketId: market.id }, period)),
    })),
  }));
  return { periods, rows };
}
