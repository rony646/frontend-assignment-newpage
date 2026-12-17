import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { setQuery } from '@/tests/support/navigation';

import HomePage from './page';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

test('renders the console heading with the selection controls', () => {
  setQuery('');
  render(<HomePage />);
  expect(screen.getByRole('heading', { name: 'Market Operations' })).toBeDefined();
  expect(screen.getByRole('navigation', { name: 'Drill level' })).toBeDefined();
  expect(screen.getByRole('region', { name: 'Selection' })).toBeDefined();
});
