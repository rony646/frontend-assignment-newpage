import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { Breadcrumb } from '@/components/dashboard/Breadcrumb';
import { dataset } from '@/lib/data/dataset';
import { marketMapRows, type MarketMapRow } from '@/lib/data/map';
import { formatPercent } from '@/lib/format/number';
import { ThresholdsProvider } from '@/lib/thresholds/use-thresholds';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import { LAZY_CHART } from '@/tests/support/lazy';
import { navigation, setQuery } from '@/tests/support/navigation';

import { ChoroplethPanel } from './ChoroplethPanel';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

afterEach(cleanup);

const rows = marketMapRows(dataset, dataset.meta.latestPeriod, null);
const [firstRow] = rows;

async function renderPanel(panelRows: readonly MarketMapRow[] = rows) {
  render(
    <UrlStateProvider catalog={dataset}>
      <ThresholdsProvider>
        <Breadcrumb />
        <ChoroplethPanel rows={panelRows} currency="USD" scopeLabel="May 2026" />
      </ThresholdsProvider>
    </UrlStateProvider>,
  );
  await screen.findByRole('group', { name: 'Forecast attainment by market' }, LAZY_CHART);
}

function germanyOnMap() {
  return screen.getByRole('button', { name: /^Germany: attainment/ });
}

describe('ChoroplethPanel', () => {
  test('makes every market a keyboard-reachable country on the map', async () => {
    setQuery('');
    await renderPanel();
    const map = screen.getByRole('group', { name: 'Forecast attainment by market' });
    const countries = within(map).getAllByRole('button');
    expect(countries).toHaveLength(dataset.markets.length);
    for (const country of countries) {
      expect(country.getAttribute('tabindex')).toBe('0');
    }
  });

  test('clicking a country writes the market into the URL', async () => {
    setQuery('');
    await renderPanel();
    fireEvent.click(germanyOnMap());
    expect(navigation.push).toHaveBeenCalledWith('/?market=de', { scroll: false });
  });

  test('Enter on a focused country drills in too', async () => {
    setQuery('');
    await renderPanel();
    fireEvent.keyDown(germanyOnMap(), { key: 'Enter' });
    expect(navigation.push).toHaveBeenCalledWith('/?market=de', { scroll: false });
  });

  test('the selected market is pressed on the map and named in the breadcrumb', async () => {
    setQuery('market=de');
    await renderPanel();
    expect(germanyOnMap().getAttribute('aria-pressed')).toBe('true');
    const crumbs = screen.getByRole('navigation', { name: 'Drill level' });
    expect(within(crumbs).getByText('Germany').getAttribute('aria-current')).toBe('page');
  });

  test('the table carries the same attainment as the map', async () => {
    setQuery('');
    await renderPanel();
    const table = screen.getByRole('table', { name: /forecast attainment by market, May 2026/ });
    for (const row of rows) {
      const attainment = formatPercent(row.attainmentPct);
      const tableRow = within(table).getByRole('row', { name: new RegExp(`^${row.name} `) });
      expect(within(tableRow).getByText(attainment)).toBeDefined();
      expect(
        screen.getByRole('button', { name: new RegExp(`^${row.name}: attainment ${attainment}`) }),
      ).toBeDefined();
    }
  });

  test('a market the atlas cannot place shows a visible warning', async () => {
    setQuery('');
    if (!firstRow) {
      throw new Error('The dataset has no markets');
    }
    const lost: MarketMapRow = { ...firstRow, id: 'zz', name: 'Atlantis' };
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await renderPanel([...rows, lost]);
    expect(screen.getByRole('alert').textContent).toContain('Atlantis');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  test('the market table renders without waiting for the map', async () => {
    setQuery('');
    render(
      <UrlStateProvider catalog={dataset}>
        <ThresholdsProvider>
          <ChoroplethPanel rows={rows} currency="USD" scopeLabel="May 2026" />
        </ThresholdsProvider>
      </UrlStateProvider>,
    );
    expect(screen.getByRole('table', { name: /forecast attainment by market/ })).toBeDefined();
    await screen.findByRole('group', { name: 'Forecast attainment by market' }, LAZY_CHART);
  });

  test('the legend names its numeric stops and the neutral colour', async () => {
    setQuery('');
    await renderPanel();
    for (const stop of ['≤88%', '94%', '100%', '104%', '≥108%', 'Not in portfolio']) {
      expect(screen.getByText(stop)).toBeDefined();
    }
  });
});
