import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PORTFOLIO } from '@/lib/data/aggregate';
import { dataset } from '@/lib/data/dataset';
import { marketRows } from '@/lib/data/markets-table';
import { FAILING_AT_RISK_PCT } from '@/lib/thresholds/save-thresholds';
import { ThresholdsProvider } from '@/lib/thresholds/use-thresholds';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import { setQuery } from '@/tests/support/navigation';

import { MarketsTable } from './MarketsTable';
import { ThresholdForm } from './ThresholdForm';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

const SERVER_ERROR_STATUS = 500;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function deferredSave() {
  let respond: (response: Response) => void = () => undefined;
  const response = new Promise<Response>((resolve) => {
    respond = resolve;
  });
  const fetchMock = vi.fn(() => response);
  vi.stubGlobal('fetch', fetchMock);
  return { fetchMock, respond };
}

function renderDashboard() {
  setQuery('');
  const rows = marketRows(dataset, { ...PORTFOLIO, regionId: 'eu' }, dataset.meta.latestPeriod);
  render(
    <UrlStateProvider catalog={dataset}>
      <ThresholdsProvider>
        <MarketsTable
          rows={rows}
          currency={dataset.meta.currency}
          statusPeriod={dataset.meta.latestPeriod}
        />
        <ThresholdForm />
      </ThresholdsProvider>
    </UrlStateProvider>,
  );
}

function atRiskInput() {
  return screen.getByRole('spinbutton', { name: 'At risk below %' });
}

function offTrackInput() {
  return screen.getByRole('spinbutton', { name: 'Off track below %' });
}

function italyStatus() {
  const row = screen.getByRole('rowheader', { name: 'Italy' }).closest('tr');
  return within(row ?? document.body).getByText(/On track|At risk|Off track/).textContent;
}

function submit(atRiskPct: string, offTrackPct: string) {
  fireEvent.change(atRiskInput(), { target: { value: atRiskPct } });
  fireEvent.change(offTrackInput(), { target: { value: offTrackPct } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
}

function describedText(input: HTMLElement) {
  return (input.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join(' ');
}

describe('ThresholdForm', () => {
  it('blocks invalid input with a message tied to the field and focuses it', async () => {
    const { fetchMock } = deferredSave();
    renderDashboard();

    submit('95', '-1');

    await screen.findByText('Fix the highlighted field to save.');
    expect(offTrackInput().getAttribute('aria-invalid')).toBe('true');
    expect(describedText(offTrackInput())).toContain('Must be between 0 and 100.');
    await waitFor(() => expect(document.activeElement).toBe(offTrackInput()));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('focuses the first invalid field when both are wrong', async () => {
    deferredSave();
    renderDashboard();

    submit('', '-1');

    await screen.findByText('Fix the highlighted field to save.');
    await waitFor(() => expect(document.activeElement).toBe(atRiskInput()));
  });

  it('recolours the dashboard before the save returns and keeps it once saved', async () => {
    const { respond } = deferredSave();
    renderDashboard();
    expect(italyStatus()).toBe('At risk');

    submit('93', '90');

    await screen.findByText('Saving…');
    expect(italyStatus()).toBe('On track');
    await act(async () => respond(Response.json({ atRiskPct: 93, offTrackPct: 90 })));
    await screen.findByText('Thresholds saved. Status is updated across the dashboard.');
    expect(italyStatus()).toBe('On track');
  });

  it('shows the save result in a toast that can be dismissed', async () => {
    const { respond } = deferredSave();
    renderDashboard();

    submit('93', '90');
    await act(async () => respond(Response.json({ atRiskPct: 93, offTrackPct: 90 })));

    const message = 'Thresholds saved. Status is updated across the dashboard.';
    await screen.findByText(message);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText(message)).toBeNull();
  });

  it('rolls the value back and shows the error next to the field when the save fails', async () => {
    const { respond } = deferredSave();
    renderDashboard();

    submit(String(FAILING_AT_RISK_PCT), '80');

    await screen.findByText('Saving…');
    expect(italyStatus()).toBe('At risk');
    await act(async () => respond(new Response(null, { status: SERVER_ERROR_STATUS })));
    await screen.findByText('Save failed. The thresholds were rolled back.');
    expect(italyStatus()).toBe('At risk');
    expect(describedText(atRiskInput())).toContain("Couldn't save. Restored 100.0%.");
    expect(describedText(offTrackInput())).toContain("Couldn't save. Restored 93.0%.");
    expect(atRiskInput()).toHaveProperty('value', '100');
  });
});
