import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { ThresholdsProvider } from '@/lib/thresholds/use-thresholds';
import { setQuery } from '@/tests/support/navigation';

import HomePage from './page';

afterEach(cleanup);

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

test('renders the console heading with the selection controls', async () => {
  setQuery('');
  render(
    <ThresholdsProvider>
      {await HomePage({ searchParams: Promise.resolve({}) })}
    </ThresholdsProvider>,
  );
  expect(screen.getByRole('heading', { name: 'Market Operations' })).toBeDefined();
  expect(screen.getByRole('navigation', { name: 'Drill level' })).toBeDefined();
  expect(screen.getByRole('region', { name: 'Selection' })).toBeDefined();
  expect(screen.getByRole('region', { name: 'Forecast attainment by market' })).toBeDefined();
});

test('scopes the map figures to the product and period in the URL', async () => {
  setQuery('product=veltrix&period=2026-03');
  render(
    <ThresholdsProvider>
      {await HomePage({ searchParams: Promise.resolve({ product: 'veltrix', period: '2026-03' }) })}
    </ThresholdsProvider>,
  );
  expect(
    screen.getByRole('table', { name: /forecast attainment by market, Veltrix, Mar 2026/ }),
  ).toBeDefined();
});

test('renders the heat map and the markets table for the region in the URL', async () => {
  setQuery('region=eu');
  render(
    <ThresholdsProvider>
      {await HomePage({ searchParams: Promise.resolve({ region: 'eu' }) })}
    </ThresholdsProvider>,
  );
  expect(screen.getByRole('region', { name: 'Attainment by market and month' })).toBeDefined();
  const marketsTable = screen.getByRole('region', { name: 'All markets' });
  expect(within(marketsTable).queryByRole('rowheader', { name: 'Japan' })).toBeNull();
});

test('keeps generated answers in the assistant rail, apart from the authoritative panels', async () => {
  setQuery('');
  render(
    <ThresholdsProvider>
      {await HomePage({ searchParams: Promise.resolve({}) })}
    </ThresholdsProvider>,
  );
  const rail = screen.getByRole('complementary', { name: 'Assistant' });
  const dashboard = screen.getByRole('main');
  expect(within(rail).getByText('Reading: Portfolio · May 2026')).toBeDefined();
  expect(within(dashboard).queryByText(/generated/i)).toBeNull();
  expect(dashboard.contains(rail)).toBe(false);
});
