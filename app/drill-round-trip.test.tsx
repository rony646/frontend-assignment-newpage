import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { ThresholdsProvider } from '@/lib/thresholds/use-thresholds';
import { LAZY_CHART } from '@/tests/support/lazy';
import { navigation, setQuery } from '@/tests/support/navigation';

import HomePage from './page';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

afterEach(() => {
  cleanup();
  setQuery('');
});

async function page(query: string) {
  setQuery(query);
  const searchParams = Object.fromEntries(new URLSearchParams(query));
  return (
    <ThresholdsProvider>
      {await HomePage({ searchParams: Promise.resolve(searchParams) })}
    </ThresholdsProvider>
  );
}

function lastPushedQuery(): string {
  const href = String(navigation.push.mock.lastCall?.[0] ?? '');
  return new URL(href, 'http://localhost').searchParams.toString();
}

function drillLevel() {
  return screen.getByRole('navigation', { name: 'Drill level' });
}

function currentLevel() {
  return within(drillLevel()).getByText(
    (_, element) => element?.getAttribute('aria-current') === 'page',
  ).textContent;
}

function marketsTable() {
  return screen.getByRole('region', { name: 'All markets' });
}

test('drills from the portfolio into a market and back up, keeping the period', async () => {
  const { rerender } = render(await page('period=2026-03'));
  expect(currentLevel()).toBe('Portfolio');
  expect(within(marketsTable()).getByRole('rowheader', { name: 'Japan' })).toBeDefined();

  fireEvent.click(await screen.findByRole('button', { name: /^Germany: attainment/ }, LAZY_CHART));
  const market = lastPushedQuery();
  expect(market).toBe('market=de&period=2026-03');
  rerender(await page(market));
  expect(currentLevel()).toBe('Germany');
  expect(screen.getByRole('region', { name: 'Germany over time' })).toBeDefined();

  fireEvent.click(within(drillLevel()).getByRole('button', { name: 'Europe' }));
  const region = lastPushedQuery();
  expect(region).toBe('region=eu&period=2026-03');
  rerender(await page(region));
  expect(currentLevel()).toBe('Europe');
  expect(within(marketsTable()).getByRole('rowheader', { name: 'Germany' })).toBeDefined();
  expect(within(marketsTable()).queryByRole('rowheader', { name: 'Japan' })).toBeNull();

  fireEvent.click(within(drillLevel()).getByRole('button', { name: 'Portfolio' }));
  const portfolio = lastPushedQuery();
  expect(portfolio).toBe('period=2026-03');
  rerender(await page(portfolio));
  expect(currentLevel()).toBe('Portfolio');
  expect(within(marketsTable()).getByRole('rowheader', { name: 'Japan' })).toBeDefined();
});

test('drills from a market into a product and back up to the market', async () => {
  const { rerender } = render(await page('market=de&period=2026-03'));
  expect(currentLevel()).toBe('Germany');

  rerender(await page('market=de&product=veltrix&period=2026-03'));
  expect(
    within(drillLevel())
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['Portfolio', '/Europe', '/Germany', '/Veltrix']);
  expect(currentLevel()).toBe('Veltrix');
  expect(screen.getByRole('region', { name: 'Germany, Veltrix over time' })).toBeDefined();

  fireEvent.click(within(drillLevel()).getByRole('button', { name: 'Germany' }));
  const market = lastPushedQuery();
  expect(market).toBe('market=de&period=2026-03');
  rerender(await page(market));
  expect(currentLevel()).toBe('Germany');
  expect(screen.getByRole('region', { name: 'Germany over time' })).toBeDefined();
});
