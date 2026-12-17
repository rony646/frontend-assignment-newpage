import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PORTFOLIO } from '@/lib/data/aggregate';
import { dataset } from '@/lib/data/dataset';
import { marketRows } from '@/lib/data/markets-table';
import { MOVERS_PER_SIDE, topMovers } from '@/lib/data/top-movers';
import { ThresholdsProvider } from '@/lib/thresholds/use-thresholds';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import { navigation, setQuery } from '@/tests/support/navigation';

import { TopMovers } from './TopMovers';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

afterEach(cleanup);

function renderMovers(query: string) {
  setQuery(query);
  const period = dataset.meta.latestPeriod;
  render(
    <UrlStateProvider catalog={dataset}>
      <ThresholdsProvider>
        <TopMovers movers={topMovers(marketRows(dataset, PORTFOLIO, period))} period={period} />
      </ThresholdsProvider>
    </UrlStateProvider>,
  );
}

function list(name: string) {
  return screen.getByRole('list', { name });
}

describe('TopMovers', () => {
  it('lists three markets on each side with growth and status', () => {
    renderMovers('');
    expect(within(list('Strongest growth')).getAllByRole('button')).toHaveLength(MOVERS_PER_SIDE);
    const weakest = within(list('Weakest growth')).getAllByRole('button');
    expect(weakest).toHaveLength(MOVERS_PER_SIDE);
    expect(weakest[0]?.textContent).toMatch(/^Germany-9\.7%Off track$/);
  });

  it('drills into the market of a picked row', () => {
    renderMovers('period=2026-03');
    fireEvent.click(within(list('Weakest growth')).getByRole('button', { name: /Germany/ }));
    expect(navigation.push).toHaveBeenCalledWith('/?market=de&period=2026-03', { scroll: false });
  });
});
