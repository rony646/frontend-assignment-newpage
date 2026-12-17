import type { Dataset, Period } from '@/lib/schemas/dataset';
import type { Comparison } from '@/lib/url/url-state';

import {
  attainmentPct,
  growthPct,
  monthlySeries,
  PORTFOLIO,
  type PeriodTotals,
  type Scope,
  type SeriesTotals,
} from './aggregate';
import { marketsInScope } from './markets-table';
import { statusKpi, type StatusKpi } from './status';

export const TREND_MONTHS = 12;

const MONTHS_BACK: Record<Comparison, number> = {
  'prior-month': 1,
  'prior-year': 12,
};

export type Figure = {
  value: number;
  previous: number | null;
  trend: number[];
};

export type MarketStatusHistory = {
  latest: StatusKpi;
  previous: StatusKpi | null;
  trend: StatusKpi[];
};

export type AttentionTile = {
  period: Period;
  comparisonPeriod: Period | null;
  markets: MarketStatusHistory[];
};

export type KpiTiles = {
  period: Period;
  comparisonPeriod: Period | null;
  revenue: Figure;
  attainment: Figure;
  growth: Figure;
  attention: AttentionTile;
};

type Metric = (totals: SeriesTotals) => number;

function revenueOf(totals: SeriesTotals): number {
  return totals.actual;
}

function periodsBack(periods: readonly Period[], period: Period, months: number): Period | null {
  const index = periods.indexOf(period) - months;
  return index >= 0 ? (periods[index] ?? null) : null;
}

function trendWindow(periods: readonly Period[], period: Period): Period[] {
  const end = periods.indexOf(period) + 1;
  return periods.slice(Math.max(0, end - TREND_MONTHS), end);
}

function totalsByPeriod(monthly: readonly PeriodTotals[]): Map<Period, SeriesTotals> {
  return new Map(monthly.map((totals) => [totals.period, totals]));
}

function figure(
  byPeriod: Map<Period, SeriesTotals>,
  metric: Metric,
  window: readonly Period[],
  period: Period,
  comparisonPeriod: Period | null,
): Figure {
  const valueAt = (at: Period) => {
    const totals = byPeriod.get(at);
    return totals ? metric(totals) : 0;
  };
  return {
    value: valueAt(period),
    previous: comparisonPeriod === null ? null : valueAt(comparisonPeriod),
    trend: window.map(valueAt),
  };
}

function seriesStatusKpi(totals: SeriesTotals | undefined): StatusKpi | null {
  if (!totals) {
    return null;
  }
  return { forecastAttainmentPct: attainmentPct(totals), growthPct: growthPct(totals) };
}

function attentionTile(dataset: Dataset, scope: Scope, comparison: Comparison): AttentionTile {
  const { periods, latestPeriod } = dataset.meta;
  const comparisonPeriod = periodsBack(periods, latestPeriod, MONTHS_BACK[comparison]);
  const window = trendWindow(periods, latestPeriod);
  const markets = marketsInScope(dataset, scope).map((market) => {
    const byPeriod = totalsByPeriod(monthlySeries(dataset, { ...PORTFOLIO, marketId: market.id }));
    return {
      latest: statusKpi(market),
      previous: comparisonPeriod === null ? null : seriesStatusKpi(byPeriod.get(comparisonPeriod)),
      trend: window.flatMap((period) => seriesStatusKpi(byPeriod.get(period)) ?? []),
    };
  });
  return { period: latestPeriod, comparisonPeriod, markets };
}

export function kpiTiles(
  dataset: Dataset,
  scope: Scope,
  period: Period,
  comparison: Comparison,
): KpiTiles {
  const { periods } = dataset.meta;
  const comparisonPeriod = periodsBack(periods, period, MONTHS_BACK[comparison]);
  const window = trendWindow(periods, period);
  const byPeriod = totalsByPeriod(monthlySeries(dataset, scope));
  const tile = (metric: Metric) => figure(byPeriod, metric, window, period, comparisonPeriod);
  return {
    period,
    comparisonPeriod,
    revenue: tile(revenueOf),
    attainment: tile(attainmentPct),
    growth: tile(growthPct),
    attention: attentionTile(dataset, scope, comparison),
  };
}
