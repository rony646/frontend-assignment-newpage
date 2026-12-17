import { useId, type InputHTMLAttributes } from 'react';
import { FOCUS_RING } from './focus';

type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string;
  hint?: string;
};

export function TextInput({ label, hint, className, ...props }: TextInputProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label text-muted">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hint ? hintId : undefined}
        className={`rounded-control border border-line bg-card px-3 py-1.5 text-body text-ink tabular-nums ${FOCUS_RING} ${className ?? ''}`}
        {...props}
      />
      {hint ? (
        <p id={hintId} className="text-caption text-faint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
