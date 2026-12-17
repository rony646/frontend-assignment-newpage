import { describe, expect, it } from 'vitest';

import { PORTFOLIO } from './aggregate';
import { dataset } from './dataset';
import { marketRows } from './markets-table';
import { MOVERS_PER_SIDE, topMovers } from './top-movers';

const LATEST = '2026-05';
const NORTH_AMERICA = { ...PORTFOLIO, regionId: 'na' };

function ids(rows: { marketId: string }[]) {
  return rows.map((row) => row.marketId);
}

describe('topMovers', () => {
  const rows = marketRows(dataset, PORTFOLIO, LATEST);
  const movers = topMovers(rows);

  it('lists the three fastest growing markets, highest first', () => {
    const growth = movers.rising.map((row) => row.growthPct);
    expect(growth).toHaveLength(MOVERS_PER_SIDE);
    expect(growth).toEqual(growth.toSorted((a, b) => b - a));
    const best = Math.max(...rows.map((row) => row.growthPct));
    expect(growth[0]).toBe(best);
  });

  it('lists the three slowest growing markets, lowest first', () => {
    const growth = movers.falling.map((row) => row.growthPct);
    expect(growth).toHaveLength(MOVERS_PER_SIDE);
    expect(growth).toEqual(growth.toSorted((a, b) => a - b));
    expect(movers.falling[0]?.marketId).toBe('de');
  });

  it('splits a small region between both sides without repeating a market', () => {
    const small = topMovers(marketRows(dataset, NORTH_AMERICA, LATEST));
    expect(small.rising).toHaveLength(1);
    expect(small.falling).toHaveLength(1);
    expect(small.rising[0]?.marketId).not.toBe(small.falling[0]?.marketId);
    expect(ids(movers.rising).some((id) => ids(movers.falling).includes(id))).toBe(false);
  });
});
