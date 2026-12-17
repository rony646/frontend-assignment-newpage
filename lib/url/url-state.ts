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

export type View = (typeof VIEWS)[number];
export type MapKpi = (typeof MAP_KPIS)[number];

export const DEFAULT_VIEW: View = 'analyst';
export const DEFAULT_MAP_KPI: MapKpi = 'revenue';

export const URL_PARAM = {
  region: 'region',
  market: 'market',
  product: 'product',
  period: 'period',
  compare: 'compare',
  view: 'view',
  mapKpi: 'kpi',
} as const;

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
};

type ReadableParams = Pick<URLSearchParams, 'get'>;

const viewSchema = z.enum(VIEWS).catch(DEFAULT_VIEW);
const mapKpiSchema = z.enum(MAP_KPIS).catch(DEFAULT_MAP_KPI);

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

export type SearchParamsRecord = Record<string, string | string[] | undefined>;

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

export function parseUrlState(params: ReadableParams, catalog: UrlCatalog): UrlState {
  return {
    ...parseDrill(params, catalog),
    productId: knownId(params.get(URL_PARAM.product), catalog.products),
    period: parsePeriod(params.get(URL_PARAM.period), catalog.meta),
    compare: parseCompare(params.get(URL_PARAM.compare), catalog),
    view: viewSchema.parse(params.get(URL_PARAM.view)),
    mapKpi: mapKpiSchema.parse(params.get(URL_PARAM.mapKpi)),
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
  return params;
}
