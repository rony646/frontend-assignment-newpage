import { describe, expect, it } from 'vitest';

import rawDataset from '@/data/data.json';
import { dataset } from './dataset';

describe('dataset', () => {
  it('exposes the parsed dataset', () => {
    expect(dataset.markets).toHaveLength(rawDataset.markets.length);
    expect(dataset.meta.latestPeriod).toBe(rawDataset.meta.latestPeriod);
  });
});
