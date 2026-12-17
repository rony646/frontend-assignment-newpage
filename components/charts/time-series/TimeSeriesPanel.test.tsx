import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { PORTFOLIO } from '@/lib/data/aggregate';
import { dataset } from '@/lib/data/dataset';
import { largestDrop, marketAnomalies, timeSeriesPoints } from '@/lib/data/time-series';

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

const GERMANY = { ...PORTFOLIO, marketId: 'de' };
const DIP_NOTE = 'Revenue fell 27% versus the prior month.';

function renderPanel(anomalies: ReturnType<typeof marketAnomalies>) {
  const points = timeSeriesPoints(dataset, GERMANY);
  render(
    <TimeSeriesPanel
      scopeName="Germany"
      points={points}
      drop={anomalies.length > 0 ? null : largestDrop(points)}
      anomalies={anomalies}
      currency={dataset.meta.currency}
    />,
  );
  return points;
}

function renderGermany() {
  return renderPanel([]);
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

  it('describes the recorded anomaly instead of the computed drop', () => {
    renderPanel(marketAnomalies(dataset, GERMANY));
    expect(screen.getByText(new RegExp(`Recorded dip in Mar 2026: ${DIP_NOTE}`))).toBeDefined();
    expect(screen.queryByText(/Largest drop/)).toBeNull();
  });

  it('flags the anomaly month with its note in the table', () => {
    renderPanel(marketAnomalies(dataset, GERMANY));
    fireEvent.click(screen.getByRole('button', { name: 'View as table' }));
    const table = screen.getByRole('table', { name: /Monthly revenue, forecast and prior year/ });
    const noteRow = within(table).getByText(new RegExp(DIP_NOTE)).closest('tr');
    expect(within(noteRow ?? table).getByRole('rowheader').textContent).toContain('Mar 2026');
  });
});
