import { Suspense } from 'react';

import { ChoroplethPanel } from '@/components/charts/choropleth/ChoroplethPanel';
import { HeatMap } from '@/components/charts/heat-map/HeatMap';
import { RadarPanel } from '@/components/charts/radar/RadarPanel';
import { Breadcrumb } from '@/components/dashboard/Breadcrumb';
import { MarketsTable } from '@/components/dashboard/MarketsTable';
import { SelectorBar } from '@/components/dashboard/SelectorBar';
import { dataset } from '@/lib/data/dataset';
import { attainmentGrid } from '@/lib/data/heat-map';
import { marketMapRows } from '@/lib/data/map';
import { marketRows } from '@/lib/data/markets-table';
import { radarComparison } from '@/lib/data/radar';
import { formatPeriod } from '@/lib/format/period';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import {
  parseUrlState,
  toSearchParams,
  type SearchParamsRecord,
  type UrlCatalog,
} from '@/lib/url/url-state';

type HomePageProps = {
  searchParams: Promise<SearchParamsRecord>;
};

function scopeLabel(catalog: UrlCatalog, period: string, productId: string | null): string {
  const product = catalog.products.find((entry) => entry.id === productId);
  const periodLabel = formatPeriod(period);
  return product ? `${product.name}, ${periodLabel}` : periodLabel;
}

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
          <div className="grid gap-3.5 lg:grid-cols-[1.5fr_1fr]">
            <ChoroplethPanel
              rows={marketMapRows(dataset, url.period, url.productId)}
              currency={meta.currency}
              scopeLabel={scopeLabel(catalog, url.period, url.productId)}
            />
            <div className="flex flex-col gap-3.5">
              <RadarPanel
                comparison={radarComparison(dataset, url, url.period)}
                periodLabel={formatPeriod(url.period)}
              />
            </div>
          </div>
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
