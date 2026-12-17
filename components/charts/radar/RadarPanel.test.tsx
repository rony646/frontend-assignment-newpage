import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { dataset } from '@/lib/data/dataset';
import { radarComparison } from '@/lib/data/radar';
import { formatPercent } from '@/lib/format/number';

import { RadarPanel } from './RadarPanel';

afterEach(cleanup);

const LATEST = dataset.meta.latestPeriod;
const PERIOD_LABEL = 'May 2026';

function renderRadar(compare: string[]) {
  const comparison = radarComparison(dataset, { regionId: 'eu', marketId: 'de', compare }, LATEST);
  render(<RadarPanel comparison={comparison} periodLabel={PERIOD_LABEL} />);
  return comparison;
}

describe('RadarPanel', () => {
  it('lists the same numbers in its table as the chart draws', () => {
    const comparison = renderRadar(['it']);
    const table = screen.getByRole('table');

    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(['Product', 'Germany', 'Italy']);
    const veltrix = comparison.points.find((point) => point.productId === 'veltrix');
    const row = within(table).getByRole('row', { name: /Veltrix/ });
    expect(
      within(row)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ).toEqual([
      formatPercent(veltrix?.scope ?? Number.NaN),
      formatPercent(veltrix?.comparison ?? Number.NaN),
    ]);
  });

  it('says when selected markets are left off the radar', () => {
    renderRadar(['it', 'br']);

    expect(screen.getByText(/1 more selected market left out/)).toBeDefined();
  });

  it('shows no note with a single comparison', () => {
    renderRadar(['it']);

    expect(screen.queryByText(/left out/)).toBeNull();
  });
});
