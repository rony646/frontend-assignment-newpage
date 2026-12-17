import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { setQuery } from '@/tests/support/navigation';

import HomePage from './page';

afterEach(cleanup);

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

test('renders the console heading with the selection controls', async () => {
  setQuery('');
  render(await HomePage({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole('heading', { name: 'Market Operations' })).toBeDefined();
  expect(screen.getByRole('navigation', { name: 'Drill level' })).toBeDefined();
  expect(screen.getByRole('region', { name: 'Selection' })).toBeDefined();
});

test('renders the heat map and the markets table for the region in the URL', async () => {
  setQuery('region=eu');
  render(await HomePage({ searchParams: Promise.resolve({ region: 'eu' }) }));
  expect(screen.getByRole('region', { name: 'Attainment by market and month' })).toBeDefined();
  expect(screen.getByRole('region', { name: 'All markets' })).toBeDefined();
  expect(screen.queryByRole('rowheader', { name: 'Japan' })).toBeNull();
});
