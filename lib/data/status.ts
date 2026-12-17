import type { Market, Status } from '@/lib/schemas/dataset';
import type { Thresholds } from '@/lib/schemas/thresholds';

export type StatusKpi = Pick<Market['kpis'], 'forecastAttainmentPct' | 'growthPct'>;

export const DEFAULT_THRESHOLDS: Thresholds = Object.freeze({ atRiskPct: 100, offTrackPct: 93 });

export function statusKpi(market: Market): StatusKpi {
  return {
    forecastAttainmentPct: market.kpis.forecastAttainmentPct,
    growthPct: market.kpis.growthPct,
  };
}

export function deriveStatus(kpi: StatusKpi, thresholds: Thresholds): Status {
  if (kpi.growthPct < 0 || kpi.forecastAttainmentPct < thresholds.offTrackPct) {
    return 'off_track';
  }
  if (kpi.forecastAttainmentPct < thresholds.atRiskPct) {
    return 'at_risk';
  }
  return 'on_track';
}

export function needsAttention(status: Status): boolean {
  return status !== 'on_track';
}
