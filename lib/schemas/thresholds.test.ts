import { describe, expect, it } from 'vitest';

import { THRESHOLD_BOUNDS, thresholdsSchema } from './thresholds';

describe('thresholdsSchema', () => {
  it('accepts at risk above off track', () => {
    expect(thresholdsSchema.safeParse({ atRiskPct: 97, offTrackPct: 93 }).success).toBe(true);
  });

  it('rejects at risk below off track', () => {
    expect(thresholdsSchema.safeParse({ atRiskPct: 90, offTrackPct: 95 }).success).toBe(false);
  });

  it('rejects at risk equal to off track', () => {
    expect(thresholdsSchema.safeParse({ atRiskPct: 95, offTrackPct: 95 }).success).toBe(false);
  });

  it('rejects a value above the upper bound', () => {
    const atRiskPct = THRESHOLD_BOUNDS.max + 1;

    expect(thresholdsSchema.safeParse({ atRiskPct, offTrackPct: 95 }).success).toBe(false);
  });

  it('rejects a value below the lower bound', () => {
    const offTrackPct = THRESHOLD_BOUNDS.min - 1;

    expect(thresholdsSchema.safeParse({ atRiskPct: 95, offTrackPct }).success).toBe(false);
  });
});
