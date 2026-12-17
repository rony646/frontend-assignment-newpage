'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';

import {
  parseUrlState,
  type Comparison,
  serializeUrlState,
  type MapKpi,
  type SortDirection,
  type SortKey,
  type UrlCatalog,
  type UrlState,
  type View,
} from './url-state';

type HistoryMode = 'push' | 'replace';

const UrlCatalogContext = createContext<UrlCatalog | null>(null);

export function UrlStateProvider({
  catalog,
  children,
}: Readonly<{ catalog: UrlCatalog; children: ReactNode }>) {
  return <UrlCatalogContext.Provider value={catalog}>{children}</UrlCatalogContext.Provider>;
}

export function useUrlCatalog(): UrlCatalog {
  const catalog = useContext(UrlCatalogContext);
  if (!catalog) {
    throw new Error('useUrlState must be used inside UrlStateProvider');
  }
  return catalog;
}

export function useUrlState() {
  const catalog = useUrlCatalog();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const state = useMemo(() => parseUrlState(searchParams, catalog), [searchParams, catalog]);

  const hrefFor = useCallback(
    (change: Partial<UrlState>) => {
      const query = serializeUrlState({ ...state, ...change }, catalog).toString();
      return query ? `${pathname}?${query}` : pathname;
    },
    [state, catalog, pathname],
  );

  const navigate = useCallback(
    (change: Partial<UrlState>, mode: HistoryMode) => {
      router[mode](hrefFor(change), { scroll: false });
    },
    [hrefFor, router],
  );

  return {
    ...state,
    selectRegion: (regionId: string | null) => navigate({ regionId, marketId: null }, 'push'),
    selectMarket: (marketId: string | null) => navigate({ marketId }, 'push'),
    selectCell: (marketId: string, period: string) => navigate({ marketId, period }, 'push'),
    selectProduct: (productId: string | null) => navigate({ productId }, 'push'),
    setCompare: (compare: string[]) => navigate({ compare }, 'push'),
    clearScope: () =>
      navigate(
        {
          regionId: null,
          marketId: null,
          productId: null,
          period: catalog.meta.latestPeriod,
          compare: [],
        },
        'push',
      ),
    setPeriod: (period: string) => navigate({ period }, 'replace'),
    setView: (view: View) => navigate({ view }, 'replace'),
    setMapKpi: (mapKpi: MapKpi) => navigate({ mapKpi }, 'replace'),
    setSort: (sortKey: SortKey, sortDirection: SortDirection) =>
      navigate({ sortKey, sortDirection }, 'replace'),
    setComparison: (comparison: Comparison) => navigate({ comparison }, 'replace'),
    setAttention: (attention: boolean) => navigate({ attention }, 'replace'),
    openScope: (scope: Partial<UrlState>) => navigate(scope, 'push'),
    hrefFor,
  };
}
