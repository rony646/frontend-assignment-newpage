import { Suspense } from 'react';

import { Breadcrumb } from '@/components/dashboard/Breadcrumb';
import { SelectorBar } from '@/components/dashboard/SelectorBar';
import { dataset } from '@/lib/data/dataset';
import { UrlStateProvider } from '@/lib/url/use-url-state';

export default function HomePage() {
  const { meta, regions, markets, products } = dataset;

  return (
    <UrlStateProvider catalog={{ meta, regions, markets, products }}>
      <Suspense>
        <main className="flex flex-col gap-4 p-7.5">
          <header className="flex flex-wrap items-center gap-6">
            <h1 className="text-title">Market Operations</h1>
            <Breadcrumb />
          </header>
          <SelectorBar />
        </main>
      </Suspense>
    </UrlStateProvider>
  );
}
