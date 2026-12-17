import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { PORTFOLIO } from '@/lib/data/aggregate';
import { dataset } from '@/lib/data/dataset';
import { largestDrop, timeSeriesPoints } from '@/lib/data/time-series';

import { TimeSeriesPanel } from './TimeSeriesPanel';

class NoopResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', NoopResizeObserver);
});

afterEach(cleanup);

function renderGermany() {
  const points = timeSeriesPoints(dataset, { ...PORTFOLIO, marketId: 'de' });
  render(
    <TimeSeriesPanel
      scopeName="Germany"
      points={points}
      drop={largestDrop(points)}
      currency={dataset.meta.currency}
    />,
  );
  return points;
}

describe('TimeSeriesPanel', () => {
  it('names the scope and describes the largest drop', () => {
    renderGermany();
    expect(screen.getByRole('heading', { name: 'Germany over time' })).toBeDefined();
    expect(screen.getByText(/Largest drop: Mar 2026, -27\.2% from Feb 2026/)).toBeDefined();
  });

  it('shows every month in a table on request and flags the drop', () => {
    const points = renderGermany();
    expect(screen.queryByRole('table')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'View as table' }));

    const table = screen.getByRole('table', { name: /Monthly revenue, forecast and prior year/ });
    const [, ...rows] = within(table).getAllByRole('row');
    expect(rows).toHaveLength(points.length);
    const dipRow = rows.find((row) => within(row).queryByText(/Largest drop/));
    expect(within(dipRow ?? table).getByRole('rowheader').textContent).toContain('Mar 2026');
  });
});
