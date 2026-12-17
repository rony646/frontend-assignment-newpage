import { z } from 'zod';

export const THRESHOLD_BOUNDS = Object.freeze({ min: 0, max: 100 });

const thresholdPctSchema = z.number().min(THRESHOLD_BOUNDS.min).max(THRESHOLD_BOUNDS.max);

export const thresholdsSchema = z
  .object({
    atRiskPct: thresholdPctSchema,
    offTrackPct: thresholdPctSchema,
  })
  .refine(({ atRiskPct, offTrackPct }) => atRiskPct > offTrackPct, {
    message: 'At risk must be above off track.',
    path: ['atRiskPct'],
  });

export type Thresholds = z.infer<typeof thresholdsSchema>;
