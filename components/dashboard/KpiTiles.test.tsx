import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PORTFOLIO, type Scope } from '@/lib/data/aggregate';
import { dataset } from '@/lib/data/dataset';
import { kpiTiles } from '@/lib/data/kpi-tiles';
import { ThresholdsProvider } from '@/lib/thresholds/use-thresholds';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import type { Comparison } from '@/lib/url/url-state';
import { navigation, setQuery } from '@/tests/support/navigation';

import { KpiTiles } from './KpiTiles';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

afterEach(cleanup);

const MAY_2026 = '2026-05';
const TILE_COUNT = 4;

function renderTiles(query: string, scope: Scope, comparison: Comparison, period = MAY_2026) {
  setQuery(query);
  render(
    <UrlStateProvider catalog={dataset}>
      <ThresholdsProvider>
        <KpiTiles
          tiles={kpiTiles(dataset, scope, period, comparison)}
          currency={dataset.meta.currency}
        />
      </ThresholdsProvider>
    </UrlStateProvider>,
  );
}

function tile(label: string) {
  const heading = screen.getByRole('heading', { name: label });
  const item = heading.closest('li');
  if (!item) {
    throw new Error(`No tile for ${label}`);
  }
  return within(item);
}

describe('KpiTiles', () => {
  it('renders the four portfolio tiles for May 2026', () => {
    renderTiles('', PORTFOLIO, 'prior-year');
    expect(screen.getAllByRole('listitem')).toHaveLength(TILE_COUNT);
    expect(tile('Revenue').getByText('$22.9M')).toBeTruthy();
    expect(tile('Revenue').getByText('+7.3% vs May 2025')).toBeTruthy();
    expect(tile('Forecast attainment').getByText('100.4%')).toBeTruthy();
    expect(tile('Growth vs prior year').getByText('+7.3%')).toBeTruthy();
    expect(tile('Markets needing attention').getByText('6 of 13')).toBeTruthy();
  });

  it('changes the deltas with the comparison period', () => {
    renderTiles('vs=prior-month', PORTFOLIO, 'prior-month');
    expect(tile('Revenue').getByText('+3.5% vs Apr 2026')).toBeTruthy();
    expect(tile('Growth vs prior year').getByText('+1.2 pts vs Apr 2026')).toBeTruthy();
  });

  it('writes the comparison period to the URL', () => {
    renderTiles('', PORTFOLIO, 'prior-year');
    fireEvent.click(screen.getByRole('radio', { name: 'vs prior month' }));
    expect(navigation.replace).toHaveBeenCalledWith('/?vs=prior-month', { scroll: false });
  });

  it('shows status with a label and a shape, not colour alone', () => {
    renderTiles('market=de', { ...PORTFOLIO, regionId: 'eu', marketId: 'de' }, 'prior-year');
    const attainment = tile('Forecast attainment');
    expect(attainment.getByText('Off track')).toBeTruthy();
    expect(attainment.getByText('92.2%')).toBeTruthy();
    expect(document.querySelector('[data-shape="square"]')).toBeTruthy();
    expect(tile('Growth vs prior year').getByText('-9.7%')).toBeTruthy();
  });

  it('hides every sparkline from assistive technology', () => {
    renderTiles('', PORTFOLIO, 'prior-year');
    const sparklines = screen.getAllByTestId('sparkline');
    expect(sparklines).toHaveLength(TILE_COUNT);
    for (const sparkline of sparklines) {
      expect(sparkline.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('links attention to the markets table filtered to those markets', () => {
    renderTiles('region=eu', { ...PORTFOLIO, regionId: 'eu' }, 'prior-year');
    expect(tile('Markets needing attention').getByText('5 of 5')).toBeTruthy();
    const link = screen.getByRole('link', { name: 'Show these markets' });
    expect(link.getAttribute('href')).toBe('/?region=eu&attention=1#markets');
  });

  it('names the status month when an earlier period is selected', () => {
    renderTiles('period=2024-08', PORTFOLIO, 'prior-year', '2024-08');
    expect(
      screen.getByRole('heading', { name: 'Markets needing attention, May 2026' }),
    ).toBeTruthy();
    expect(tile('Revenue').getByText('No comparison period in the data')).toBeTruthy();
  });
});
