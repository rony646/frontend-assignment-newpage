import { useId, type InputHTMLAttributes } from 'react';
import { FOCUS_RING } from './focus';

type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextInput({ label, hint, error, className, ...props }: TextInputProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label text-muted">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : undefined}
        className={`rounded-control border bg-card px-3 py-1.5 text-body text-ink tabular-nums ${error ? 'border-off-track' : 'border-line'} ${FOCUS_RING} ${className ?? ''}`}
        {...props}
      />
      {hint ? (
        <p id={hintId} className="text-caption text-faint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-caption font-semibold text-off-track">
          {error}
        </p>
      ) : null}
    </div>
  );
}
