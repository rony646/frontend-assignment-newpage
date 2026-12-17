import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { StatusBadge } from './StatusBadge';

afterEach(cleanup);

const CASES = [
  { status: 'on_track', label: 'On track', shape: 'circle' },
  { status: 'at_risk', label: 'At risk', shape: 'triangle' },
  { status: 'off_track', label: 'Off track', shape: 'square' },
] as const;

describe('StatusBadge', () => {
  test.each(CASES)('renders $status with its label and a $shape', ({ status, label, shape }) => {
    const { container } = render(<StatusBadge status={status} />);
    expect(screen.getByText(label)).toBeDefined();
    expect(container.querySelector(`svg[data-shape="${shape}"]`)).not.toBeNull();
  });

  test('gives each status a distinct shape', () => {
    const shapes = CASES.map(({ status }) => {
      const { container } = render(<StatusBadge status={status} />);
      return container.querySelector('svg')?.getAttribute('data-shape');
    });
    expect(new Set(shapes).size).toBe(CASES.length);
  });
});
