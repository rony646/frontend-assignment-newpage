import { Suspense } from 'react';

import { HeatMap } from '@/components/charts/heat-map/HeatMap';
import { Breadcrumb } from '@/components/dashboard/Breadcrumb';
import { MarketsTable } from '@/components/dashboard/MarketsTable';
import { SelectorBar } from '@/components/dashboard/SelectorBar';
import { dataset } from '@/lib/data/dataset';
import { attainmentGrid } from '@/lib/data/heat-map';
import { marketRows } from '@/lib/data/markets-table';
import { parseUrlState, toSearchParams, type SearchParamsRecord } from '@/lib/url/url-state';
import { UrlStateProvider } from '@/lib/url/use-url-state';

type HomePageProps = {
  searchParams: Promise<SearchParamsRecord>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const { meta, regions, markets, products } = dataset;
  const catalog = { meta, regions, markets, products };
  const url = parseUrlState(toSearchParams(await searchParams), catalog);
  const scope = { regionId: url.regionId, marketId: url.marketId, productId: url.productId };

  return (
    <UrlStateProvider catalog={catalog}>
      <Suspense>
        <main className="flex flex-col gap-4 p-7.5">
          <header className="flex flex-wrap items-center gap-6">
            <h1 className="text-title">Market Operations</h1>
            <Breadcrumb />
          </header>
          <SelectorBar />
          <div className="grid gap-3.5 lg:grid-cols-2">
            <HeatMap grid={attainmentGrid(dataset, scope, url.period)} />
            <MarketsTable
              rows={marketRows(dataset, scope, url.period)}
              currency={meta.currency}
              statusPeriod={meta.latestPeriod}
            />
          </div>
        </main>
      </Suspense>
    </UrlStateProvider>
  );
}
