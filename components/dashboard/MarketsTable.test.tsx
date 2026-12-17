import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PORTFOLIO, type Scope } from '@/lib/data/aggregate';
import { dataset } from '@/lib/data/dataset';
import { marketRows } from '@/lib/data/markets-table';
import { ThresholdsProvider } from '@/lib/thresholds/use-thresholds';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import { navigation, setQuery } from '@/tests/support/navigation';

import { MarketsTable } from './MarketsTable';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

afterEach(cleanup);

const EUROPE: Scope = { ...PORTFOLIO, regionId: 'eu' };
const SHARE_ORDER = ['Italy', 'France', 'Spain', 'United Kingdom', 'Germany'];

function renderTable(query: string, scope = EUROPE) {
  setQuery(query);
  const rows = marketRows(dataset, scope, dataset.meta.latestPeriod);
  render(
    <UrlStateProvider catalog={dataset}>
      <ThresholdsProvider>
        <MarketsTable
          rows={rows}
          currency={dataset.meta.currency}
          statusPeriod={dataset.meta.latestPeriod}
        />
      </ThresholdsProvider>
    </UrlStateProvider>,
  );
}

function marketOrder() {
  return screen.getAllByRole('rowheader').map((cell) => cell.textContent);
}

describe('MarketsTable', () => {
  it('sorts by revenue, highest first, by default', () => {
    renderTable('');
    expect(marketOrder()).toEqual(['United Kingdom', 'Germany', 'France', 'Italy', 'Spain']);
    const header = screen.getByRole('columnheader', { name: /Revenue/ });
    expect(header.getAttribute('aria-sort')).toBe('descending');
  });

  it('follows the sort held in the URL', () => {
    renderTable('sort=growth&dir=asc');
    expect(marketOrder()).toEqual(['Germany', 'Spain', 'Italy', 'United Kingdom', 'France']);
  });

  it('sorts by share from the URL, as it would after a reload', () => {
    renderTable('sort=share&dir=desc');
    expect(marketOrder()).toEqual(SHARE_ORDER);
    const header = screen.getByRole('columnheader', { name: /Share/ });
    expect(header.getAttribute('aria-sort')).toBe('descending');
  });

  it('writes the share sort to the URL, highest first', () => {
    renderTable('');
    fireEvent.click(screen.getByRole('button', { name: /Share/ }));
    expect(navigation.replace).toHaveBeenCalledWith('/?sort=share', { scroll: false });
  });

  it('writes a picked column to the URL', () => {
    renderTable('');
    fireEvent.click(screen.getByRole('button', { name: /Growth/ }));
    expect(navigation.replace).toHaveBeenCalledWith('/?sort=growth', { scroll: false });
  });

  it('flips the direction of the active column', () => {
    renderTable('sort=growth');
    fireEvent.click(screen.getByRole('button', { name: /Growth/ }));
    expect(navigation.replace).toHaveBeenCalledWith('/?sort=growth&dir=asc', { scroll: false });
  });

  it('shows status with its label and negative growth as a signed figure', () => {
    renderTable('');
    const germany = screen.getByRole('rowheader', { name: 'Germany' }).closest('tr');
    expect(germany).not.toBeNull();
    const cells = within(germany ?? document.body);
    expect(cells.getByText('Off track')).toBeDefined();
    expect(cells.getByText('-9.7%')).toBeDefined();
  });

  it('narrows to the markets needing attention and clears the filter', () => {
    renderTable('attention=1', PORTFOLIO);
    expect(screen.getByRole('heading', { name: 'Markets needing attention' })).toBeDefined();
    expect(marketOrder()).toEqual([
      'United Kingdom',
      'Germany',
      'France',
      'Brazil',
      'Italy',
      'Spain',
    ]);
    fireEvent.click(screen.getByRole('button', { name: 'Remove Needs attention' }));
    expect(navigation.replace).toHaveBeenCalledWith('/', { scroll: false });
  });
});
