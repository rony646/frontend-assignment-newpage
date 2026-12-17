import type { Dataset, Market, Period, SeriesRow, Status } from '@/lib/schemas/dataset';

const PERCENT_SCALE = 100;

export type Scope = {
  regionId: string | null;
  marketId: string | null;
  productId: string | null;
};

export type SeriesTotals = {
  actual: number;
  forecast: number;
  priorYear: number;
  units: number;
};

export type PeriodTotals = SeriesTotals & { period: Period };

export type StatusCounts = Record<Status, number>;

export type Mover = {
  market: Market;
  growthPct: number;
};

export const PORTFOLIO: Scope = Object.freeze({ regionId: null, marketId: null, productId: null });

const EMPTY_TOTALS: SeriesTotals = Object.freeze({ actual: 0, forecast: 0, priorYear: 0, units: 0 });

function marketIdsInScope(dataset: Dataset, scope: Scope): Set<string> {
  return new Set(
    dataset.markets
      .filter((market) => scope.marketId === null || market.id === scope.marketId)
      .filter((market) => scope.regionId === null || market.regionId === scope.regionId)
      .map((market) => market.id),
  );
}

function rowsInScope(dataset: Dataset, scope: Scope): SeriesRow[] {
  const marketIds = marketIdsInScope(dataset, scope);
  return dataset.series.filter(
    (row) =>
      marketIds.has(row.marketId) && (scope.productId === null || row.productId === scope.productId),
  );
}

function addRow(totals: SeriesTotals, row: SeriesRow): SeriesTotals {
  return {
    actual: totals.actual + row.actual,
    forecast: totals.forecast + row.forecast,
    priorYear: totals.priorYear + row.priorYear,
    units: totals.units + row.units,
  };
}

function sumRows(rows: SeriesRow[]): SeriesTotals {
  return rows.reduce(addRow, EMPTY_TOTALS);
}

export function sumSeries(dataset: Dataset, scope: Scope, period: Period): SeriesTotals {
  return sumRows(rowsInScope(dataset, scope).filter((row) => row.period === period));
}

export function growthPct(totals: SeriesTotals): number {
  if (totals.priorYear === 0) {
    return 0;
  }
  return (totals.actual / totals.priorYear - 1) * PERCENT_SCALE;
}

export function attainmentPct(totals: SeriesTotals): number {
  if (totals.forecast === 0) {
    return 0;
  }
  return (totals.actual / totals.forecast) * PERCENT_SCALE;
}

export function monthlySeries(dataset: Dataset, scope: Scope): PeriodTotals[] {
  const rows = rowsInScope(dataset, scope);
  return dataset.meta.periods.map((period) => ({
    period,
    ...sumRows(rows.filter((row) => row.period === period)),
  }));
}

function emptyStatusCounts(): StatusCounts {
  return { on_track: 0, at_risk: 0, off_track: 0 };
}

export function countKpiStatuses(dataset: Dataset, regionId: string | null = null): StatusCounts {
  return dataset.markets
    .filter((market) => regionId === null || market.regionId === regionId)
    .reduce(
      (counts, market) => ({ ...counts, [market.kpis.status]: counts[market.kpis.status] + 1 }),
      emptyStatusCounts(),
    );
}

export function topMoversByGrowth(dataset: Dataset, period: Period, limit: number): Mover[] {
  return dataset.markets
    .map((market) => ({
      market,
      growthPct: growthPct(sumSeries(dataset, { ...PORTFOLIO, marketId: market.id }, period)),
    }))
    .sort((a, b) => Math.abs(b.growthPct) - Math.abs(a.growthPct))
    .slice(0, limit);
}
