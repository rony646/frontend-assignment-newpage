import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PORTFOLIO } from '@/lib/data/aggregate';
import { dataset } from '@/lib/data/dataset';
import { attainmentGrid } from '@/lib/data/heat-map';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import { navigation, setQuery } from '@/tests/support/navigation';

import { HeatMap } from './HeatMap';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

afterEach(cleanup);

const GERMANY_DIP = '2026-03';
const GERMANY_DIP_LABEL = 'Germany, Mar 2026: 92.2% attainment';
const GERMANY_DIP_COLOR =
  'color-mix(in oklab, var(--color-attainment-88), var(--color-attainment-94) 71%)';
const MONTH_COLUMNS = 12;

function renderHeatMap(query: string) {
  setQuery(query);
  const grid = attainmentGrid(dataset, { ...PORTFOLIO, regionId: 'eu' }, dataset.meta.latestPeriod);
  render(
    <UrlStateProvider catalog={dataset}>
      <HeatMap grid={grid} />
    </UrlStateProvider>,
  );
}

describe('HeatMap', () => {
  it('is a table with month and market headers', () => {
    renderHeatMap('region=eu');
    expect(screen.getAllByRole('columnheader')).toHaveLength(MONTH_COLUMNS);
    expect(screen.getByRole('rowheader', { name: 'Germany' })).toBeDefined();
  });

  it('gives each cell its value as text and its colour from the attainment scale', () => {
    renderHeatMap('region=eu');
    const cell = screen.getByRole('button', { name: GERMANY_DIP_LABEL });
    expect(cell.style.backgroundColor).toBe(GERMANY_DIP_COLOR);
  });

  it('selects the market and the month of a picked cell', () => {
    renderHeatMap('region=eu');
    fireEvent.click(screen.getByRole('button', { name: GERMANY_DIP_LABEL }));
    expect(navigation.push).toHaveBeenCalledWith(`/?market=de&period=${GERMANY_DIP}`, {
      scroll: false,
    });
  });

  it('marks the cell that matches the selection', () => {
    renderHeatMap(`market=de&period=${GERMANY_DIP}`);
    const cell = screen.getByRole('button', { name: GERMANY_DIP_LABEL });
    expect(cell.getAttribute('aria-pressed')).toBe('true');
  });
});
