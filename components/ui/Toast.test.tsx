import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Toast, TOAST_DURATION_MS } from './Toast';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Toast', () => {
  it('announces the message in a status region', () => {
    render(<Toast toast={{ message: 'Saved.', tone: 'success' }} onDismiss={() => undefined} />);

    expect(screen.getByRole('status').textContent).toContain('Saved.');
  });

  it('dismisses itself after a few seconds', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(<Toast toast={{ message: 'Save failed.', tone: 'error' }} onDismiss={onDismiss} />);

    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS - 1));
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('keeps the status region in place when there is nothing to show', () => {
    render(<Toast toast={null} onDismiss={() => undefined} />);

    expect(screen.getByRole('status').textContent).toBe('');
  });
});
