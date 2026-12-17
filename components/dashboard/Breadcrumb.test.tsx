import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { dataset } from '@/lib/data/dataset';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import { navigation, setQuery } from '@/tests/support/navigation';

import { Breadcrumb } from './Breadcrumb';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

afterEach(cleanup);

function renderCrumbs(query: string) {
  setQuery(query);
  render(
    <UrlStateProvider catalog={dataset}>
      <Breadcrumb />
    </UrlStateProvider>,
  );
}

describe('Breadcrumb', () => {
  it('marks the current drill level', () => {
    renderCrumbs('market=de');
    expect(screen.getByText('Germany').getAttribute('aria-current')).toBe('page');
  });

  it('goes back up to the region', () => {
    renderCrumbs('market=de&period=2026-03');
    fireEvent.click(screen.getByRole('button', { name: 'Europe' }));
    expect(navigation.push).toHaveBeenCalledWith('/?region=eu&period=2026-03', { scroll: false });
  });

  it('goes back up to the portfolio', () => {
    renderCrumbs('region=eu');
    fireEvent.click(screen.getByRole('button', { name: 'Portfolio' }));
    expect(navigation.push).toHaveBeenCalledWith('/', { scroll: false });
  });

  it('shows the product as the current level', () => {
    renderCrumbs('market=de&product=veltrix');
    expect(screen.getByText('Veltrix').getAttribute('aria-current')).toBe('page');
  });

  it('goes back up from the product to the market', () => {
    renderCrumbs('market=de&product=veltrix&period=2026-03');
    fireEvent.click(screen.getByRole('button', { name: 'Germany' }));
    expect(navigation.push).toHaveBeenCalledWith('/?market=de&period=2026-03', {
      scroll: false,
    });
  });
});
