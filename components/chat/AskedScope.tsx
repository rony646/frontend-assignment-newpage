import { FOCUS_RING } from '@/components/ui/focus';

type AskedScopeProps = {
  askedLabel: string;
  movedTo: string | null;
  onReturn: () => void;
};

export function AskedScope({ askedLabel, movedTo, onReturn }: AskedScopeProps) {
  return (
    <div className="self-end text-right text-caption text-muted">
      <p>Asked about {askedLabel}</p>
      {movedTo ? (
        <p>
          Dashboard now shows {movedTo}.{' '}
          <button
            type="button"
            onClick={onReturn}
            className={`rounded-cell font-semibold text-accent hover:underline ${FOCUS_RING}`}
          >
            Back to {askedLabel}
          </button>
        </p>
      ) : null}
    </div>
  );
}
