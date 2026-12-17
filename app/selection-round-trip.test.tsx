import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { ThresholdsProvider } from '@/lib/thresholds/use-thresholds';
import { LAZY_CHART } from '@/tests/support/lazy';
import { navigation, setQuery } from '@/tests/support/navigation';

import { POST } from './api/chat/route';
import HomePage from './page';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

const QUESTION = 'Why did Germany dip?';
const STREAM_TIMEOUT_MS = 15_000;

afterEach(() => {
  cleanup();
  setQuery('');
  vi.unstubAllGlobals();
});

function streamFromRoute(): string[] {
  const bodies: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (input, init) => {
      bodies.push(String(init?.body));
      return POST(new Request(new URL(String(input), 'http://localhost'), init));
    }),
  );
  return bodies;
}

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

function rail() {
  return screen.getByRole('complementary', { name: 'Assistant' });
}

test('drills from the map, asks about that market, then follows a citation back to the dashboard', async () => {
  const bodies = streamFromRoute();
  const { rerender } = render(await page(''));

  fireEvent.click(await screen.findByRole('button', { name: /^Germany: attainment/ }, LAZY_CHART));
  rerender(await page(lastPushedQuery()));
  expect(within(rail()).getByText('Reading: Germany · May 2026')).toBeDefined();

  fireEvent.change(screen.getByLabelText('Ask about the data'), { target: { value: QUESTION } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(JSON.parse(bodies[0] ?? '')).toEqual({
    question: QUESTION,
    scope: { regionId: 'eu', marketId: 'de', productId: null, period: '2026-05' },
  });

  const citation = await waitFor(
    () => within(rail()).getByRole('button', { name: 'Source: DE · Veltrix · Mar 2026' }),
    { timeout: STREAM_TIMEOUT_MS },
  );
  fireEvent.click(citation);
  const cited = lastPushedQuery();
  expect(cited).toBe('market=de&product=veltrix&period=2026-03');
  rerender(await page(cited));

  expect(screen.getByRole('region', { name: 'Germany, Veltrix over time' })).toBeDefined();
  expect(within(rail()).getByText('Reading: Germany, Veltrix · Mar 2026')).toBeDefined();
  expect(within(rail()).getByText('Asked about Germany · May 2026')).toBeDefined();
  expect(within(rail()).getByText(/Dashboard now shows Germany, Veltrix · Mar 2026/)).toBeDefined();
});
