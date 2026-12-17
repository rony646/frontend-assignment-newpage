import { FOCUS_RING } from './focus';

type FilterChipProps = {
  label: string;
  onRemove: () => void;
};

export function FilterChip({ label, onRemove }: FilterChipProps) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/5 py-1 pr-1 pl-2.5 text-label text-accent">
      {label}
      <button
        type="button"
        aria-label={`Remove ${label}`}
        onClick={onRemove}
        className={`inline-flex size-5 items-center justify-center rounded-full hover:bg-accent/10 ${FOCUS_RING}`}
      >
        <span aria-hidden>×</span>
      </button>
    </span>
  );
}
