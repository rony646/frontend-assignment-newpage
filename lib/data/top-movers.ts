import type { MarketRow } from './markets-table';

export type TopMovers = {
  rising: MarketRow[];
  falling: MarketRow[];
};

export const MOVERS_PER_SIDE = 3;
const SIDES = 2;

function byGrowthDescending(a: MarketRow, b: MarketRow): number {
  return b.growthPct - a.growthPct || a.name.localeCompare(b.name);
}

export function topMovers(rows: readonly MarketRow[], limit: number = MOVERS_PER_SIDE): TopMovers {
  const ranked = rows.toSorted(byGrowthDescending);
  const rising = ranked.slice(0, Math.min(limit, Math.ceil(ranked.length / SIDES)));
  const falling = ranked
    .slice(rising.length)
    .toReversed()
    .slice(0, limit);
  return { rising, falling };
}
