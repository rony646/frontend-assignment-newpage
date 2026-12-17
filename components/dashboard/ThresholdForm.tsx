'use client';

import { useActionState, useEffect, useId, useRef } from 'react';

import { Button } from '@/components/ui/Button';
import { TextInput } from '@/components/ui/TextInput';
import { formatPercent } from '@/lib/format/number';
import { THRESHOLD_BOUNDS, type Thresholds } from '@/lib/schemas/thresholds';
import { saveThresholds } from '@/lib/thresholds/save-thresholds';
import {
  changedFields,
  parseDraft,
  readDraft,
  THRESHOLD_FIELDS,
  toDraft,
  type FieldErrors,
  type ThresholdDraft,
  type ThresholdField,
} from '@/lib/thresholds/threshold-draft';
import { useThresholds } from '@/lib/thresholds/use-thresholds';

type Outcome = 'idle' | 'invalid' | 'saved' | 'failed';

type FormState = {
  draft: ThresholdDraft;
  errors: FieldErrors;
  outcome: Outcome;
};

const STEP = 0.1;

const FIELD_COPY: Record<ThresholdField, { label: string; hint: string }> = {
  atRiskPct: { label: 'At risk below %', hint: 'Forecast attainment under this is at risk.' },
  offTrackPct: {
    label: 'Off track below %',
    hint: 'Under this, or with negative growth, a market is off track.',
  },
};

const OUTCOME_MESSAGE: Record<Outcome, string> = {
  idle: '',
  invalid: 'Fix the highlighted field to save.',
  saved: 'Saved. Status is updated across the dashboard.',
  failed: 'Save failed. The thresholds were rolled back.',
};

const SAVING_MESSAGE = 'Saving…';

function rollbackErrors(next: Thresholds, saved: Thresholds): FieldErrors {
  return Object.fromEntries(
    changedFields(next, saved).map((field) => [
      field,
      `Couldn't save. Restored ${formatPercent(saved[field])}.`,
    ]),
  );
}

export function ThresholdForm() {
  const headingId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const { saved, showPending, commit } = useThresholds();

  const [state, submit, pending] = useActionState(
    async (_previous: FormState, formData: FormData): Promise<FormState> => {
      const draft = readDraft(formData);
      const parsed = parseDraft(draft);
      if (!parsed.success) {
        return { draft, errors: parsed.errors, outcome: 'invalid' };
      }
      showPending(parsed.thresholds);
      if (!(await saveThresholds(parsed.thresholds))) {
        return {
          draft: toDraft(saved),
          errors: rollbackErrors(parsed.thresholds, saved),
          outcome: 'failed',
        };
      }
      commit(parsed.thresholds);
      return { draft, errors: {}, outcome: 'saved' };
    },
    { draft: toDraft(saved), errors: {}, outcome: 'idle' },
  );

  useEffect(() => {
    const firstInvalid = THRESHOLD_FIELDS.find((field) => state.errors[field]);
    const input = firstInvalid ? formRef.current?.elements.namedItem(firstInvalid) : null;
    if (input instanceof HTMLInputElement) {
      input.focus();
    }
  }, [state]);

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-card border border-line bg-card px-4.5 py-4 shadow-card"
    >
      <h2 id={headingId} className="text-section">
        Alert thresholds
      </h2>
      <form ref={formRef} action={submit} noValidate className="flex flex-col gap-3">
        {THRESHOLD_FIELDS.map((field) => (
          <TextInput
            key={field}
            name={field}
            type="number"
            inputMode="decimal"
            min={THRESHOLD_BOUNDS.min}
            max={THRESHOLD_BOUNDS.max}
            step={STEP}
            defaultValue={state.draft[field]}
            label={FIELD_COPY[field].label}
            hint={FIELD_COPY[field].hint}
            error={state.errors[field]}
          />
        ))}
        <div className="flex items-center gap-2">
          <Button type="submit" variant="primary" disabled={pending}>
            Save
          </Button>
          <p role="status" className="text-caption text-muted">
            {pending ? SAVING_MESSAGE : OUTCOME_MESSAGE[state.outcome]}
          </p>
        </div>
      </form>
      <p className="text-caption text-faint">
        Thresholds are authoritative settings, not assistant suggestions.
      </p>
    </section>
  );
}
