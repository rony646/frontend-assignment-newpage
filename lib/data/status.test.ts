import { describe, expect, it } from 'vitest';

import { dataset } from './dataset';
import { DEFAULT_THRESHOLDS, deriveStatus, statusKpi } from './status';

describe('deriveStatus', () => {
  it.each(dataset.markets.map((market) => [market.name, market]))(
    'matches the reported status of %s with the default thresholds',
    (_name, market) => {
      expect(deriveStatus(statusKpi(market), DEFAULT_THRESHOLDS)).toBe(market.kpis.status);
    },
  );

  it('treats a value on a threshold as the better status', () => {
    const thresholds = { atRiskPct: 100, offTrackPct: 90 };

    expect(deriveStatus({ forecastAttainmentPct: 100, growthPct: 1 }, thresholds)).toBe('on_track');
    expect(deriveStatus({ forecastAttainmentPct: 90, growthPct: 1 }, thresholds)).toBe('at_risk');
    expect(deriveStatus({ forecastAttainmentPct: 89.9, growthPct: 1 }, thresholds)).toBe(
      'off_track',
    );
  });

  it('keeps negative growth off track whatever the attainment', () => {
    expect(
      deriveStatus({ forecastAttainmentPct: 120, growthPct: -0.1 }, { atRiskPct: 1, offTrackPct: 0 }),
    ).toBe('off_track');
  });
});
