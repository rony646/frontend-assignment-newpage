import { describe, expect, test } from 'vitest';
import { attainmentColor } from './tokens';

const CASES = [
  { name: 'returns the stop token on a stop', percent: 100, color: 'var(--color-attainment-100)' },
  {
    name: 'holds the low end exactly at its stop',
    percent: 88,
    color: 'var(--color-attainment-88)',
  },
  {
    name: 'holds the high end exactly at its stop',
    percent: 108,
    color: 'var(--color-attainment-108)',
  },
  { name: 'clamps below the scale', percent: 70, color: 'var(--color-attainment-88)' },
  { name: 'clamps above the scale', percent: 130, color: 'var(--color-attainment-108)' },
  {
    name: 'blends the two neighbouring stops between them',
    percent: 97,
    color: 'color-mix(in oklab, var(--color-attainment-94), var(--color-attainment-100) 50%)',
  },
] as const;

describe('attainmentColor', () => {
  test.each(CASES)('$name', ({ percent, color }) => {
    expect(attainmentColor(percent)).toBe(color);
  });
});
