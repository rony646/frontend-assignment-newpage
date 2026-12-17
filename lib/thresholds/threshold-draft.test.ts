import { describe, expect, it } from 'vitest';

import { THRESHOLD_BOUNDS } from '@/lib/schemas/thresholds';

import { changedFields, parseDraft } from './threshold-draft';

const OUT_OF_BOUNDS = 'Must be between 0 and 100.';

describe('parseDraft', () => {
  it('accepts the bounds themselves', () => {
    const draft = {
      atRiskPct: String(THRESHOLD_BOUNDS.max),
      offTrackPct: String(THRESHOLD_BOUNDS.min),
    };

    expect(parseDraft(draft)).toEqual({
      success: true,
      thresholds: { atRiskPct: THRESHOLD_BOUNDS.max, offTrackPct: THRESHOLD_BOUNDS.min },
    });
  });

  it('reports a value just past each bound against its own field', () => {
    expect(parseDraft({ atRiskPct: '100.1', offTrackPct: '-0.1' })).toEqual({
      success: false,
      errors: { atRiskPct: OUT_OF_BOUNDS, offTrackPct: OUT_OF_BOUNDS },
    });
  });

  it('asks for a number when a field is empty or not numeric', () => {
    expect(parseDraft({ atRiskPct: '', offTrackPct: 'abc' })).toEqual({
      success: false,
      errors: { atRiskPct: 'Enter a number.', offTrackPct: 'Enter a number.' },
    });
  });

  it('puts the ordering rule on the at risk field', () => {
    expect(parseDraft({ atRiskPct: '90', offTrackPct: '90' })).toEqual({
      success: false,
      errors: { atRiskPct: 'At risk must be above off track.' },
    });
  });
});

describe('changedFields', () => {
  it('lists only the fields that differ from the saved thresholds', () => {
    const saved = { atRiskPct: 100, offTrackPct: 93 };

    expect(changedFields({ atRiskPct: 99, offTrackPct: 93 }, saved)).toEqual(['atRiskPct']);
    expect(changedFields(saved, saved)).toEqual(['atRiskPct', 'offTrackPct']);
  });
});
