import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { dataset } from '@/lib/data/dataset';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import { navigation, setQuery } from '@/tests/support/navigation';

import { SelectorBar } from './SelectorBar';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

beforeAll(() => {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
});

afterEach(cleanup);

function renderBar(query: string) {
  setQuery(query);
  render(
    <UrlStateProvider catalog={dataset}>
      <SelectorBar />
    </UrlStateProvider>,
  );
}

function pick(selectLabel: string, optionLabel: string) {
  fireEvent.keyDown(screen.getByLabelText(selectLabel), { key: 'Enter' });
  fireEvent.keyDown(screen.getByRole('option', { name: optionLabel }), { key: 'Enter' });
}

describe('SelectorBar', () => {
  it('reflects the selection held in the URL', () => {
    renderBar('market=de&period=2026-03');
    expect(screen.getByLabelText('Region').textContent).toContain('Europe');
    expect(screen.getByLabelText('Market').textContent).toContain('Germany');
    expect(screen.getByLabelText('Period').textContent).toContain('Mar 2026');
  });

  it('writes a picked market to the URL', () => {
    renderBar('');
    pick('Market', 'Germany');
    expect(navigation.push).toHaveBeenCalledWith('/?market=de', { scroll: false });
  });

  it('adds a market to the comparison', () => {
    renderBar('compare=it');
    pick('Compare', 'Brazil');
    expect(navigation.push).toHaveBeenCalledWith('/?compare=it%2Cbr', { scroll: false });
  });

  it('removes a single filter from its chip', () => {
    renderBar('market=de&product=veltrix');
    fireEvent.click(screen.getByRole('button', { name: 'Remove Market: Germany' }));
    expect(navigation.push).toHaveBeenCalledWith('/?region=eu&product=veltrix', {
      scroll: false,
    });
  });

  it('returns to the default scope on clear all and keeps the view', () => {
    renderBar('market=de&product=veltrix&period=2026-03&compare=it&view=executive');
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(navigation.push).toHaveBeenCalledWith('/?view=executive', { scroll: false });
  });

  it('shows no chips at the default scope', () => {
    renderBar('');
    expect(screen.queryByRole('list', { name: 'Active filters' })).toBeNull();
  });
});
