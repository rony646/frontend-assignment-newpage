import { formatPeriod } from '@/lib/format/period';
import type { ChatScope } from '@/lib/schemas/chat';
import type { UrlCatalog, UrlState } from '@/lib/url/url-state';

type Named = { id: string; name: string };

export type FilterKind = 'region' | 'market' | 'product' | 'period' | 'compare';

export type ActiveFilter = {
  kind: FilterKind;
  id: string;
  label: string;
};

export type DrillLevel = 'portfolio' | 'region' | 'market' | 'product';

export type Crumb = {
  level: DrillLevel;
  id: string | null;
  label: string;
  place: Place;
};

export const PORTFOLIO_LABEL = 'Portfolio';

const SCOPE_SEPARATOR = ' · ';

export type Place = Pick<UrlState, 'regionId' | 'marketId' | 'productId'>;

const PORTFOLIO_PLACE: Place = Object.freeze({ regionId: null, marketId: null, productId: null });

const FILTER_LABELS: Record<FilterKind, string> = {
  region: 'Region',
  market: 'Market',
  product: 'Product',
  period: 'Period',
  compare: 'Compare',
};

function nameOf(entries: readonly Named[], id: string): string {
  return entries.find((entry) => entry.id === id)?.name ?? id;
}

function filter(kind: FilterKind, id: string, name: string): ActiveFilter {
  return { kind, id, label: `${FILTER_LABELS[kind]}: ${name}` };
}

export function marketsInRegion(catalog: UrlCatalog, regionId: string | null) {
  return regionId === null
    ? catalog.markets
    : catalog.markets.filter((market) => market.regionId === regionId);
}

export function compareCandidates(state: UrlState, catalog: UrlCatalog) {
  return catalog.markets.filter(
    (market) => market.id !== state.marketId && !state.compare.includes(market.id),
  );
}

export function activeFilters(state: UrlState, catalog: UrlCatalog): ActiveFilter[] {
  const filters: ActiveFilter[] = [];
  if (state.regionId) {
    filters.push(filter('region', state.regionId, nameOf(catalog.regions, state.regionId)));
  }
  if (state.marketId) {
    filters.push(filter('market', state.marketId, nameOf(catalog.markets, state.marketId)));
  }
  if (state.productId) {
    filters.push(filter('product', state.productId, nameOf(catalog.products, state.productId)));
  }
  if (state.period !== catalog.meta.latestPeriod) {
    filters.push(filter('period', state.period, formatPeriod(state.period)));
  }
  for (const marketId of state.compare) {
    filters.push(filter('compare', marketId, nameOf(catalog.markets, marketId)));
  }
  return filters;
}

function placeCrumbs(state: Place, catalog: UrlCatalog): Crumb[] {
  const crumbs: Crumb[] = [
    { level: 'portfolio', id: null, label: PORTFOLIO_LABEL, place: PORTFOLIO_PLACE },
  ];
  if (state.regionId) {
    crumbs.push({
      level: 'region',
      id: state.regionId,
      label: nameOf(catalog.regions, state.regionId),
      place: { ...PORTFOLIO_PLACE, regionId: state.regionId },
    });
  }
  if (state.marketId) {
    crumbs.push({
      level: 'market',
      id: state.marketId,
      label: nameOf(catalog.markets, state.marketId),
      place: { ...PORTFOLIO_PLACE, regionId: state.regionId, marketId: state.marketId },
    });
  }
  return crumbs;
}

export function breadcrumb(state: Place, catalog: UrlCatalog): Crumb[] {
  const crumbs = placeCrumbs(state, catalog);
  if (state.productId) {
    crumbs.push({
      level: 'product',
      id: state.productId,
      label: nameOf(catalog.products, state.productId),
      place: { regionId: state.regionId, marketId: state.marketId, productId: state.productId },
    });
  }
  return crumbs;
}

export function scopeName(state: Place, catalog: UrlCatalog): string {
  const place = placeCrumbs(state, catalog).at(-1)?.label ?? PORTFOLIO_LABEL;
  return state.productId ? `${place}, ${nameOf(catalog.products, state.productId)}` : place;
}

export function chatScope(state: ChatScope): ChatScope {
  return {
    regionId: state.regionId,
    marketId: state.marketId,
    productId: state.productId,
    period: state.period,
  };
}

export function scopeLabel(scope: ChatScope, catalog: UrlCatalog): string {
  return `${scopeName(scope, catalog)}${SCOPE_SEPARATOR}${formatPeriod(scope.period)}`;
}

export function sameScope(left: ChatScope, right: ChatScope): boolean {
  return (
    left.regionId === right.regionId &&
    left.marketId === right.marketId &&
    left.productId === right.productId &&
    left.period === right.period
  );
}
