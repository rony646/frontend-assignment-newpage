import type { Dataset, Period } from '@/lib/schemas/dataset';
import type { SortDirection, SortKey } from '@/lib/url/url-state';

import { attainmentPct, growthPct, sumSeries, type Scope } from './aggregate';
import { statusKpi, type StatusKpi } from './status';

export type MarketRow = {
  marketId: string;
  name: string;
  revenue: number;
  target: number;
  attainmentPct: number;
  growthPct: number;
  sharePct: number;
  statusKpi: StatusKpi;
};

type NumericSortKey = Exclude<SortKey, 'market'>;

type NumericRowFields = Pick<
  MarketRow,
  'revenue' | 'target' | 'attainmentPct' | 'growthPct' | 'sharePct'
>;

const NUMERIC_FIELDS: Record<NumericSortKey, keyof NumericRowFields> = {
  revenue: 'revenue',
  target: 'target',
  attainment: 'attainmentPct',
  growth: 'growthPct',
  share: 'sharePct',
};

export function marketsInScope(dataset: Dataset, scope: Scope) {
  return dataset.markets.filter(
    (market) => scope.regionId === null || market.regionId === scope.regionId,
  );
}

export function marketRows(dataset: Dataset, scope: Scope, period: Period): MarketRow[] {
  return marketsInScope(dataset, scope).map((market) => {
    const totals = sumSeries(dataset, { ...scope, marketId: market.id }, period);
    return {
      marketId: market.id,
      name: market.name,
      revenue: totals.actual,
      target: totals.forecast,
      attainmentPct: attainmentPct(totals),
      growthPct: growthPct(totals),
      sharePct: market.kpis.sharePct,
      statusKpi: statusKpi(market),
    };
  });
}

function compareRows(a: MarketRow, b: MarketRow, key: SortKey): number {
  if (key === 'market') {
    return a.name.localeCompare(b.name);
  }
  const field = NUMERIC_FIELDS[key];
  return a[field] - b[field] || a.name.localeCompare(b.name);
}

export function sortMarketRows(
  rows: readonly MarketRow[],
  key: SortKey,
  direction: SortDirection,
): MarketRow[] {
  const sign = direction === 'asc' ? 1 : -1;
  return rows.toSorted((a, b) => sign * compareRows(a, b, key));
}
