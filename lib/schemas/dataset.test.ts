import { describe, expect, it } from 'vitest';

import rawDataset from '@/data/data.json';
import { datasetSchema, marketSchema, periodSchema, seriesRowSchema } from './dataset';

const validMarket = rawDataset.markets[0];
const validRow = rawDataset.series[0];

describe('datasetSchema', () => {
  it('parses the real data.json', () => {
    expect(datasetSchema.safeParse(rawDataset).success).toBe(true);
  });

  it('rejects an unknown status', () => {
    const market = { ...validMarket, kpis: { ...validMarket?.kpis, status: 'behind' } };

    expect(marketSchema.safeParse(market).success).toBe(false);
  });

  it('rejects a malformed period on a series row', () => {
    const row = { ...validRow, period: '2026-13' };

    expect(seriesRowSchema.safeParse(row).success).toBe(false);
  });
});

describe('periodSchema', () => {
  it.each(['2026-05', '2024-12'])('accepts %s', (period) => {
    expect(periodSchema.safeParse(period).success).toBe(true);
  });

  it.each(['2026-5', '2026-00', '26-05', '2026/05', '2026-05-01'])('rejects %s', (period) => {
    expect(periodSchema.safeParse(period).success).toBe(false);
  });
});
