import { z } from 'zod';

import type { Dataset } from '@/lib/schemas/dataset';

type Kpis = Dataset['markets'][number]['kpis'];

export const VIEWS = ['analyst', 'executive'] as const;
export const MAP_KPIS = [
  'revenue',
  'growthPct',
  'sharePct',
  'forecastAttainmentPct',
] as const satisfies readonly (keyof Kpis)[];

export const SORT_KEYS = ['market', 'revenue', 'target', 'attainment', 'growth', 'share'] as const;
export const SORT_DIRECTIONS = ['asc', 'desc'] as const;
export const COMPARISONS = ['prior-year', 'prior-month'] as const;

export type View = (typeof VIEWS)[number];
export type MapKpi = (typeof MAP_KPIS)[number];
export type SortKey = (typeof SORT_KEYS)[number];
export type SortDirection = (typeof SORT_DIRECTIONS)[number];
export type Comparison = (typeof COMPARISONS)[number];

export const DEFAULT_VIEW: View = 'analyst';
export const DEFAULT_MAP_KPI: MapKpi = 'revenue';
export const DEFAULT_SORT_KEY: SortKey = 'revenue';
export const DEFAULT_SORT_DIRECTION: SortDirection = 'desc';
export const DEFAULT_COMPARISON: Comparison = 'prior-year';

export const URL_PARAM = {
  region: 'region',
  market: 'market',
  product: 'product',
  period: 'period',
  compare: 'compare',
  view: 'view',
  mapKpi: 'kpi',
  sortKey: 'sort',
  sortDirection: 'dir',
  comparison: 'vs',
  attention: 'attention',
} as const;

const FLAG_ON = '1';

const LIST_SEPARATOR = ',';

export type UrlCatalog = Pick<Dataset, 'meta' | 'regions' | 'markets' | 'products'>;

export type UrlState = {
  regionId: string | null;
  marketId: string | null;
  productId: string | null;
  period: string;
  compare: string[];
  view: View;
  mapKpi: MapKpi;
  sortKey: SortKey;
  sortDirection: SortDirection;
  comparison: Comparison;
  attention: boolean;
};

export type SearchParamsRecord = Record<string, string | string[] | undefined>;

type ReadableParams = Pick<URLSearchParams, 'get'>;

const viewSchema = z.enum(VIEWS).catch(DEFAULT_VIEW);
const mapKpiSchema = z.enum(MAP_KPIS).catch(DEFAULT_MAP_KPI);
const sortKeySchema = z.enum(SORT_KEYS).catch(DEFAULT_SORT_KEY);
const sortDirectionSchema = z.enum(SORT_DIRECTIONS).catch(DEFAULT_SORT_DIRECTION);
const comparisonSchema = z.enum(COMPARISONS).catch(DEFAULT_COMPARISON);

export function toSearchParams(record: SearchParamsRecord): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(record)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (first !== undefined) {
      params.set(key, first);
    }
  }
  return params;
}

function knownId(value: string | null, ids: readonly { id: string }[]): string | null {
  return ids.some((entry) => entry.id === value) ? value : null;
}

function parseDrill(params: ReadableParams, catalog: UrlCatalog) {
  const market = catalog.markets.find((entry) => entry.id === params.get(URL_PARAM.market));
  if (market) {
    return { regionId: market.regionId, marketId: market.id };
  }
  return { regionId: knownId(params.get(URL_PARAM.region), catalog.regions), marketId: null };
}

function parsePeriod(value: string | null, meta: UrlCatalog['meta']): string {
  return value !== null && meta.periods.includes(value) ? value : meta.latestPeriod;
}

function parseCompare(value: string | null, catalog: UrlCatalog): string[] {
  const requested = new Set(value?.split(LIST_SEPARATOR) ?? []);
  return catalog.markets.map((market) => market.id).filter((id) => requested.has(id));
}

export function parseUrlState(params: ReadableParams, catalog: UrlCatalog): UrlState {
  return {
    ...parseDrill(params, catalog),
    productId: knownId(params.get(URL_PARAM.product), catalog.products),
    period: parsePeriod(params.get(URL_PARAM.period), catalog.meta),
    compare: parseCompare(params.get(URL_PARAM.compare), catalog),
    view: viewSchema.parse(params.get(URL_PARAM.view)),
    mapKpi: mapKpiSchema.parse(params.get(URL_PARAM.mapKpi)),
    sortKey: sortKeySchema.parse(params.get(URL_PARAM.sortKey)),
    sortDirection: sortDirectionSchema.parse(params.get(URL_PARAM.sortDirection)),
    comparison: comparisonSchema.parse(params.get(URL_PARAM.comparison)),
    attention: params.get(URL_PARAM.attention) === FLAG_ON,
  };
}

export function serializeUrlState(state: UrlState, catalog: UrlCatalog): URLSearchParams {
  const params = new URLSearchParams();
  if (state.marketId) {
    params.set(URL_PARAM.market, state.marketId);
  } else if (state.regionId) {
    params.set(URL_PARAM.region, state.regionId);
  }
  if (state.productId) {
    params.set(URL_PARAM.product, state.productId);
  }
  if (state.period !== catalog.meta.latestPeriod) {
    params.set(URL_PARAM.period, state.period);
  }
  if (state.compare.length > 0) {
    params.set(URL_PARAM.compare, state.compare.join(LIST_SEPARATOR));
  }
  if (state.view !== DEFAULT_VIEW) {
    params.set(URL_PARAM.view, state.view);
  }
  if (state.mapKpi !== DEFAULT_MAP_KPI) {
    params.set(URL_PARAM.mapKpi, state.mapKpi);
  }
  if (state.sortKey !== DEFAULT_SORT_KEY) {
    params.set(URL_PARAM.sortKey, state.sortKey);
  }
  if (state.sortDirection !== DEFAULT_SORT_DIRECTION) {
    params.set(URL_PARAM.sortDirection, state.sortDirection);
  }
  if (state.comparison !== DEFAULT_COMPARISON) {
    params.set(URL_PARAM.comparison, state.comparison);
  }
  if (state.attention) {
    params.set(URL_PARAM.attention, FLAG_ON);
  }
  return params;
}
