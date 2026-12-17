import { describe, expect, it } from 'vitest';

import rawFixtures from '@/data/fixtures.json';
import { fixturesFileSchema } from './fixtures';

describe('fixturesFileSchema', () => {
  it('parses the real fixtures.json', () => {
    expect(fixturesFileSchema.safeParse(rawFixtures).success).toBe(true);
  });
});
