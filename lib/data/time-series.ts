import type { Anomaly, Dataset, Period } from '@/lib/schemas/dataset';

import { monthlySeries, type Scope } from './aggregate';

const PERCENT_SCALE = 100;

export type TimeSeriesPoint = {
  period: Period;
  actual: number;
  forecast: number;
  priorYear: number;
  gap: number;
  gapPct: number;
};

export type MonthlyDrop = {
  period: Period;
  previousPeriod: Period;
  changePct: number;
};

function gapPct(actual: number, forecast: number): number {
  return forecast === 0 ? 0 : (actual / forecast - 1) * PERCENT_SCALE;
}

export function timeSeriesPoints(dataset: Dataset, scope: Scope): TimeSeriesPoint[] {
  return monthlySeries(dataset, scope).map(({ period, actual, forecast, priorYear }) => ({
    period,
    actual,
    forecast,
    priorYear,
    gap: actual - forecast,
    gapPct: gapPct(actual, forecast),
  }));
}

function monthlyChanges(points: readonly TimeSeriesPoint[]): MonthlyDrop[] {
  return points.slice(1).flatMap((point, index) => {
    const previous = points[index];
    if (!previous || previous.actual === 0) {
      return [];
    }
    return [
      {
        period: point.period,
        previousPeriod: previous.period,
        changePct: (point.actual / previous.actual - 1) * PERCENT_SCALE,
      },
    ];
  });
}

export function largestDrop(points: readonly TimeSeriesPoint[]): MonthlyDrop | null {
  return monthlyChanges(points)
    .filter((change) => change.changePct < 0)
    .reduce<MonthlyDrop | null>(
      (worst, change) => (worst === null || change.changePct < worst.changePct ? change : worst),
      null,
    );
}

export function marketAnomalies(dataset: Dataset, scope: Scope): Anomaly[] {
  const market = dataset.markets.find((entry) => entry.id === scope.marketId);
  if (!market) {
    return [];
  }
  const periods = new Set(dataset.meta.periods);
  return market.kpis.anomalies.filter((anomaly) => periods.has(anomaly.period));
}
