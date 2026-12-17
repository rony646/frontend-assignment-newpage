import { Suspense } from 'react';

import { ChoroplethPanel } from '@/components/charts/choropleth/ChoroplethPanel';
import { Breadcrumb } from '@/components/dashboard/Breadcrumb';
import { SelectorBar } from '@/components/dashboard/SelectorBar';
import { dataset } from '@/lib/data/dataset';
import { marketMapRows } from '@/lib/data/map';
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

  return (
    <UrlStateProvider catalog={catalog}>
      <Suspense>
        <main className="flex flex-col gap-4 p-7.5">
          <header className="flex flex-wrap items-center gap-6">
            <h1 className="text-title">Market Operations</h1>
            <Breadcrumb />
          </header>
          <SelectorBar />
          <ChoroplethPanel
            rows={marketMapRows(dataset, url.period, url.productId)}
            currency={meta.currency}
            scopeLabel={scopeLabel(catalog, url.period, url.productId)}
          />
        </main>
      </Suspense>
    </UrlStateProvider>
  );
}
