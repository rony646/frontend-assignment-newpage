import { Suspense } from 'react';

import { ChoroplethPanel } from '@/components/charts/choropleth/ChoroplethPanel';
import { HeatMap } from '@/components/charts/heat-map/HeatMap';
import { RadarPanel } from '@/components/charts/radar/RadarPanel';
import { AssistantRail } from '@/components/chat/AssistantRail';
import { Breadcrumb } from '@/components/dashboard/Breadcrumb';
import { KpiTiles } from '@/components/dashboard/KpiTiles';
import { TimeSeriesPanel } from '@/components/charts/time-series/TimeSeriesPanel';
import { MarketsTable } from '@/components/dashboard/MarketsTable';
import { SelectorBar } from '@/components/dashboard/SelectorBar';
import { ThresholdForm } from '@/components/dashboard/ThresholdForm';
import { ViewToggle } from '@/components/dashboard/ViewToggle';
import { dataset } from '@/lib/data/dataset';
import { attainmentGrid } from '@/lib/data/heat-map';
import { kpiTiles } from '@/lib/data/kpi-tiles';
import { marketMapRows } from '@/lib/data/map';
import { marketRows } from '@/lib/data/markets-table';
import { radarComparison } from '@/lib/data/radar';
import { scopeName } from '@/lib/data/selection';
import { largestDrop, timeSeriesPoints } from '@/lib/data/time-series';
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
  const points = timeSeriesPoints(dataset, scope);
  const analyst = url.view === 'analyst';

  return (
    <UrlStateProvider catalog={catalog}>
      <Suspense>
        <div className="grid items-start gap-3.5 p-7.5 xl:grid-cols-[minmax(0,1fr)_404px]">
          <main className="flex min-w-0 flex-col gap-4">
            <header className="flex flex-wrap items-center gap-6">
              <h1 className="text-title">Market Operations</h1>
              <Breadcrumb />
              <ViewToggle />
            </header>
            <SelectorBar />
            <KpiTiles
              tiles={kpiTiles(dataset, scope, url.period, url.comparison)}
              currency={meta.currency}
            />
            <div className="grid gap-3.5 lg:grid-cols-[1.5fr_1fr]">
              <ChoroplethPanel
                rows={marketMapRows(dataset, url.period, url.productId)}
                currency={meta.currency}
                scopeLabel={scopeLabel(catalog, url.period, url.productId)}
              />
              <div className="flex flex-col gap-3.5">
                {analyst && (
                  <RadarPanel
                    comparison={radarComparison(dataset, url, url.period)}
                    periodLabel={formatPeriod(url.period)}
                  />
                )}
                <TimeSeriesPanel
                  scopeName={scopeName(url, catalog)}
                  points={points}
                  drop={largestDrop(points)}
                  currency={meta.currency}
                />
              </div>
            </div>
            {analyst && (
              <div className="grid gap-3.5 lg:grid-cols-2">
                <HeatMap grid={attainmentGrid(dataset, scope, url.period)} />
                <MarketsTable
                  rows={marketRows(dataset, scope, url.period)}
                  currency={meta.currency}
                  statusPeriod={meta.latestPeriod}
                />
                <ThresholdForm />
              </div>
            )}
          </main>
          <AssistantRail scopeLabel={`${scopeName(url, catalog)} · ${formatPeriod(url.period)}`} />
        </div>
      </Suspense>
    </UrlStateProvider>
  );
}
