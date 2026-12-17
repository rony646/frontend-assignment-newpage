import type { Dataset, Period } from '@/lib/schemas/dataset';

import { attainmentPct, growthPct, sumSeries } from './aggregate';
import { statusKpi, type StatusKpi } from './status';

export type MarketMapRow = {
  id: string;
  name: string;
  regionName: string;
  revenue: number;
  growthPct: number;
  attainmentPct: number;
  statusKpi: StatusKpi;
};

export type AttainmentSummary = {
  highest: MarketMapRow;
  lowest: MarketMapRow;
  belowTarget: number;
};

const TARGET_ATTAINMENT_PCT = 100;

export function marketMapRows(
  dataset: Dataset,
  period: Period,
  productId: string | null,
): MarketMapRow[] {
  return dataset.markets.map((market) => {
    const totals = sumSeries(
      dataset,
      { regionId: null, marketId: market.id, productId },
      period,
    );
    return {
      id: market.id,
      name: market.name,
      regionName:
        dataset.regions.find((region) => region.id === market.regionId)?.name ?? market.regionId,
      revenue: totals.actual,
      growthPct: growthPct(totals),
      attainmentPct: attainmentPct(totals),
      statusKpi: statusKpi(market),
    };
  });
}

export function summarizeAttainment(rows: readonly MarketMapRow[]): AttainmentSummary | null {
  const [first, ...rest] = rows;
  if (!first) {
    return null;
  }
  return rest.reduce<AttainmentSummary>(
    (summary, row) => ({
      highest: row.attainmentPct > summary.highest.attainmentPct ? row : summary.highest,
      lowest: row.attainmentPct < summary.lowest.attainmentPct ? row : summary.lowest,
      belowTarget: summary.belowTarget + (row.attainmentPct < TARGET_ATTAINMENT_PCT ? 1 : 0),
    }),
    {
      highest: first,
      lowest: first,
      belowTarget: first.attainmentPct < TARGET_ATTAINMENT_PCT ? 1 : 0,
    },
  );
}
