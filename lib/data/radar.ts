import type { Dataset, Period } from '@/lib/schemas/dataset';

import { attainmentPct, PORTFOLIO, sumSeries, type Scope } from './aggregate';
import { PORTFOLIO_LABEL } from './selection';

export type RadarSeriesKey = 'scope' | 'comparison';

export type RadarSeries = {
  key: RadarSeriesKey;
  label: string;
};

export type RadarPoint = {
  productId: string;
  product: string;
} & Partial<Record<RadarSeriesKey, number>>;

export type RadarComparison = {
  series: RadarSeries[];
  points: RadarPoint[];
  omittedComparisons: number;
};

type RadarInput = {
  regionId: string | null;
  marketId: string | null;
  compare: readonly string[];
};

function nameOf(entries: readonly { id: string; name: string }[], id: string): string | undefined {
  return entries.find((entry) => entry.id === id)?.name;
}

function scopeLabel(dataset: Dataset, scope: Scope): string {
  if (scope.marketId) {
    return nameOf(dataset.markets, scope.marketId) ?? scope.marketId;
  }
  if (scope.regionId) {
    return nameOf(dataset.regions, scope.regionId) ?? scope.regionId;
  }
  return PORTFOLIO_LABEL;
}

export function productAttainment(dataset: Dataset, scope: Scope, period: Period): number[] {
  return dataset.products.map((product) =>
    attainmentPct(sumSeries(dataset, { ...scope, productId: product.id }, period)),
  );
}

export function radarComparison(
  dataset: Dataset,
  { regionId, marketId, compare }: RadarInput,
  period: Period,
): RadarComparison {
  const scope: Scope = { ...PORTFOLIO, regionId, marketId };
  const [comparedMarketId, ...omitted] = compare;
  const comparison: Scope | null = comparedMarketId
    ? { ...PORTFOLIO, marketId: comparedMarketId }
    : null;

  const scopeValues = productAttainment(dataset, scope, period);
  const comparisonValues = comparison ? productAttainment(dataset, comparison, period) : [];

  const series: RadarSeries[] = [{ key: 'scope', label: scopeLabel(dataset, scope) }];
  if (comparison) {
    series.push({ key: 'comparison', label: scopeLabel(dataset, comparison) });
  }

  const points = dataset.products.map((product, index) => ({
    productId: product.id,
    product: product.name,
    scope: scopeValues[index],
    ...(comparison ? { comparison: comparisonValues[index] } : {}),
  }));

  return { series, points, omittedComparisons: omitted.length };
}

export const RADAR_TICK_STEP = 5;
const TARGET_PCT = 100;

export function radarDomain(points: readonly RadarPoint[]): [number, number] {
  const values = points.flatMap((point) => [point.scope, point.comparison]);
  const defined = values.filter((value) => value !== undefined);
  const low = Math.min(TARGET_PCT, ...defined);
  const high = Math.max(TARGET_PCT, ...defined);
  return [
    Math.floor(low / RADAR_TICK_STEP) * RADAR_TICK_STEP,
    Math.ceil(high / RADAR_TICK_STEP) * RADAR_TICK_STEP,
  ];
}
