import type { z } from 'zod';

import { THRESHOLD_BOUNDS, thresholdsSchema, type Thresholds } from '@/lib/schemas/thresholds';

export type ThresholdField = keyof Thresholds;

export type ThresholdDraft = Record<ThresholdField, string>;

export type FieldErrors = Partial<Record<ThresholdField, string>>;

export const THRESHOLD_FIELDS: readonly ThresholdField[] = ['atRiskPct', 'offTrackPct'];

const ENTER_A_NUMBER = 'Enter a number.';
const OUT_OF_BOUNDS = `Must be between ${THRESHOLD_BOUNDS.min} and ${THRESHOLD_BOUNDS.max}.`;

type ParsedDraft =
  { success: true; thresholds: Thresholds } | { success: false; errors: FieldErrors };

export function toDraft(thresholds: Thresholds): ThresholdDraft {
  return { atRiskPct: String(thresholds.atRiskPct), offTrackPct: String(thresholds.offTrackPct) };
}

export function readDraft(formData: FormData): ThresholdDraft {
  const read = (field: ThresholdField) => {
    const value = formData.get(field);
    return typeof value === 'string' ? value.trim() : '';
  };
  return { atRiskPct: read('atRiskPct'), offTrackPct: read('offTrackPct') };
}

function toNumber(value: string): number {
  return value === '' ? Number.NaN : Number(value);
}

function isThresholdField(value: unknown): value is ThresholdField {
  return value === 'atRiskPct' || value === 'offTrackPct';
}

function issueMessage(issue: z.core.$ZodIssue): string {
  if (issue.code === 'invalid_type') {
    return ENTER_A_NUMBER;
  }
  if (issue.code === 'too_small' || issue.code === 'too_big') {
    return OUT_OF_BOUNDS;
  }
  return issue.message;
}

export function parseDraft(draft: ThresholdDraft): ParsedDraft {
  const parsed = thresholdsSchema.safeParse({
    atRiskPct: toNumber(draft.atRiskPct),
    offTrackPct: toNumber(draft.offTrackPct),
  });
  if (parsed.success) {
    return { success: true, thresholds: parsed.data };
  }
  const errors: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const [field] = issue.path;
    if (isThresholdField(field) && !errors[field]) {
      errors[field] = issueMessage(issue);
    }
  }
  return { success: false, errors };
}

export function changedFields(next: Thresholds, saved: Thresholds): ThresholdField[] {
  const changed = THRESHOLD_FIELDS.filter((field) => next[field] !== saved[field]);
  return changed.length > 0 ? changed : [...THRESHOLD_FIELDS];
}
