import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { dataset } from '@/lib/data/dataset';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import { navigation, setQuery } from '@/tests/support/navigation';

import { SelectorBar } from './SelectorBar';
import { ViewToggle } from './ViewToggle';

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

function renderToggle(query: string) {
  setQuery(query);
  render(
    <UrlStateProvider catalog={dataset}>
      <ViewToggle />
      <SelectorBar />
    </UrlStateProvider>,
  );
}

function pick(selectLabel: string, optionLabel: string) {
  fireEvent.keyDown(screen.getByLabelText(selectLabel), { key: 'Enter' });
  fireEvent.keyDown(screen.getByRole('option', { name: optionLabel }), { key: 'Enter' });
}

describe('ViewToggle', () => {
  it('marks the view held in the URL as pressed', () => {
    renderToggle('view=executive');
    expect(screen.getByRole('radio', { name: 'Executive' }).getAttribute('aria-checked')).toBe(
      'true',
    );
    expect(screen.getByRole('radio', { name: 'Analyst' }).getAttribute('aria-checked')).toBe(
      'false',
    );
  });

  it('defaults to the analyst view', () => {
    renderToggle('');
    expect(screen.getByRole('radio', { name: 'Analyst' }).getAttribute('aria-checked')).toBe(
      'true',
    );
  });

  it('writes the view to the URL and keeps the selection', () => {
    renderToggle('market=de&period=2026-03');
    fireEvent.click(screen.getByRole('radio', { name: 'Executive' }));
    expect(navigation.replace).toHaveBeenCalledWith('/?market=de&period=2026-03&view=executive', {
      scroll: false,
    });
  });

  it('keeps the view through a selection change', () => {
    renderToggle('view=executive');
    pick('Region', 'Europe');
    expect(navigation.push).toHaveBeenCalledWith('/?region=eu&view=executive', { scroll: false });
    pick('Period', 'Mar 2026');
    expect(navigation.replace).toHaveBeenCalledWith('/?period=2026-03&view=executive', {
      scroll: false,
    });
  });

  it('moves between views with the arrow keys', async () => {
    renderToggle('');
    const group = screen.getByRole('radiogroup', { name: 'Audience' });
    expect(group.tabIndex).toBe(0);
    const analyst = screen.getByRole('radio', { name: 'Analyst' });
    analyst.focus();
    fireEvent.keyDown(analyst, { key: 'ArrowLeft' });
    const executive = screen.getByRole('radio', { name: 'Executive' });
    await waitFor(() => expect(document.activeElement).toBe(executive));
  });
});
