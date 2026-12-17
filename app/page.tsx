import { Suspense } from 'react';

import { ChoroplethPanel } from '@/components/charts/choropleth/ChoroplethPanel';
import { LazyHeatMap } from '@/components/charts/heat-map/LazyHeatMap';
import { RadarPanel } from '@/components/charts/radar/RadarPanel';
import { Breadcrumb } from '@/components/dashboard/Breadcrumb';
import { ConsoleLayout } from '@/components/dashboard/ConsoleLayout';
import { KpiTiles } from '@/components/dashboard/KpiTiles';
import { TimeSeriesPanel } from '@/components/charts/time-series/TimeSeriesPanel';
import { PanelBoundary } from '@/components/observability/PanelBoundary';
import { MarketsTable } from '@/components/dashboard/MarketsTable';
import { TopMovers } from '@/components/dashboard/TopMovers';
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
import { topMovers } from '@/lib/data/top-movers';
import { largestDrop, marketAnomalies, timeSeriesPoints } from '@/lib/data/time-series';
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
  const rows = marketRows(dataset, scope, url.period);
  const anomalies = marketAnomalies(dataset, scope);
  const analyst = url.view === 'analyst';

  return (
    <UrlStateProvider catalog={catalog}>
      <Suspense>
        <ConsoleLayout>
          <header className="flex flex-wrap items-center gap-6">
            <h1 className="text-title">Market Operations</h1>
            <Breadcrumb />
            <ViewToggle />
          </header>
          <SelectorBar />
          <PanelBoundary name="KPI tiles">
            <KpiTiles
              tiles={kpiTiles(dataset, scope, url.period, url.comparison)}
              currency={meta.currency}
            />
          </PanelBoundary>
          <PanelBoundary name="Top movers">
            <TopMovers movers={topMovers(rows)} period={url.period} />
          </PanelBoundary>
          <div className="grid gap-3.5 lg:grid-cols-[1.5fr_1fr]">
            <PanelBoundary name="Map">
              <ChoroplethPanel
                rows={marketMapRows(dataset, url.period, url.productId)}
                currency={meta.currency}
                scopeLabel={scopeLabel(catalog, url.period, url.productId)}
              />
            </PanelBoundary>
            <div className="flex flex-col gap-3.5">
              {analyst && (
                <PanelBoundary name="Radar">
                  <RadarPanel
                    comparison={radarComparison(dataset, url, url.period)}
                    periodLabel={formatPeriod(url.period)}
                  />
                </PanelBoundary>
              )}
              <PanelBoundary name="Time series">
                <TimeSeriesPanel
                  scopeName={scopeName(url, catalog)}
                  points={points}
                  drop={anomalies.length > 0 ? null : largestDrop(points)}
                  anomalies={anomalies}
                  currency={meta.currency}
                />
              </PanelBoundary>
            </div>
          </div>
          {analyst && (
            <div className="grid gap-3.5 lg:grid-cols-2">
              <PanelBoundary name="Heat map">
                <LazyHeatMap grid={attainmentGrid(dataset, scope, url.period)} />
              </PanelBoundary>
              <PanelBoundary name="Thresholds">
                <ThresholdForm />
              </PanelBoundary>
              <div className="lg:col-span-2">
                <PanelBoundary name="Markets table">
                  <MarketsTable
                    rows={rows}
                    currency={meta.currency}
                    statusPeriod={meta.latestPeriod}
                  />
                </PanelBoundary>
              </div>
            </div>
          )}
        </ConsoleLayout>
      </Suspense>
    </UrlStateProvider>
  );
}
