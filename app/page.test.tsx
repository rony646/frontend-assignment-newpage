import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { setQuery } from '@/tests/support/navigation';

import HomePage from './page';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

afterEach(cleanup);

test('renders the console heading with the selection controls and the map', async () => {
  setQuery('');
  render(await HomePage({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole('heading', { name: 'Market Operations' })).toBeDefined();
  expect(screen.getByRole('navigation', { name: 'Drill level' })).toBeDefined();
  expect(screen.getByRole('region', { name: 'Selection' })).toBeDefined();
  expect(screen.getByRole('region', { name: 'Forecast attainment by market' })).toBeDefined();
});

test('scopes the map figures to the product and period in the URL', async () => {
  setQuery('product=veltrix&period=2026-03');
  render(
    await HomePage({ searchParams: Promise.resolve({ product: 'veltrix', period: '2026-03' }) }),
  );
  expect(screen.getByRole('table', { name: /Veltrix, Mar 2026/ })).toBeDefined();
});
