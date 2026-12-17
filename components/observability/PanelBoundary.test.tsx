import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PanelBoundary } from './PanelBoundary';

let shouldThrow = true;

function FlakyChart() {
  if (shouldThrow) throw new Error('Chart exploded');
  return <p>Chart drawn</p>;
}

function Dashboard() {
  return (
    <div>
      <PanelBoundary name="Radar">
        <FlakyChart />
      </PanelBoundary>
      <PanelBoundary name="Time series">
        <p>Time series drawn</p>
      </PanelBoundary>
    </div>
  );
}

function beaconBodies(): Promise<unknown[]> {
  const calls = vi.mocked(navigator.sendBeacon).mock.calls;
  return Promise.all(
    calls.map(async ([, data]) => (data instanceof Blob ? JSON.parse(await data.text()) : null)),
  );
}

describe('PanelBoundary', () => {
  afterEach(() => {
    cleanup();
    shouldThrow = true;
    vi.mocked(navigator.sendBeacon).mockClear();
    vi.restoreAllMocks();
  });

  it('shows the fallback for the broken panel and keeps the rest of the page', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    render(<Dashboard />);

    expect(screen.getByRole('alert').textContent).toContain('Radar could not be shown');
    expect(screen.getByText('Time series drawn')).toBeTruthy();
    expect(await beaconBodies()).toEqual([
      expect.objectContaining({ component: 'Radar', message: 'Chart exploded' }),
    ]);
  });

  it('renders the panel again after Retry', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(<Dashboard />);

    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(screen.getByText('Chart drawn')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
