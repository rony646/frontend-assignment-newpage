import { Suspense } from 'react';

import { dataset } from '@/lib/data/dataset';
import { UrlStateProvider } from '@/lib/url/use-url-state';

export default function HomePage() {
  const { meta, regions, markets, products } = dataset;

  return (
    <UrlStateProvider catalog={{ meta, regions, markets, products }}>
      <Suspense>
        <main>
          <h1>Market Operations</h1>
        </main>
      </Suspense>
    </UrlStateProvider>
  );
}
