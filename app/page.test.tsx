import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import HomePage from './page';

test('renders the console heading', () => {
  render(<HomePage />);
  expect(screen.getByRole('heading', { name: 'Market Operations' })).toBeDefined();
});
