import { Button } from '@/components/ui/Button';
import { ShapeMark } from '@/components/ui/StatusBadge';

export const LOW_CONFIDENCE_LABEL = 'Uncertain answer';
export const ABSTAIN_LABEL = "Can't answer this from the data";
export const ERROR_LABEL = 'The answer failed';
export const PARTIAL_NOTE = 'The text above is unfinished.';

export function LowConfidenceNotice() {
  return (
    <p className="mb-2 flex items-start gap-2 rounded-control border border-at-risk-tint bg-card px-2.5 py-1.5 text-label">
      <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-at-risk">
        <ShapeMark shape="triangle" />
        {LOW_CONFIDENCE_LABEL}
      </span>
      <span className="text-muted">Treat it as directional and check the cited rows.</span>
    </p>
  );
}

type AbstainNoticeProps = {
  reason: string;
  onEdit: () => void;
};

export function AbstainNotice({ reason, onEdit }: AbstainNoticeProps) {
  return (
    <div className="flex flex-col items-start gap-2">
      <p className="font-semibold">{ABSTAIN_LABEL}</p>
      {reason ? <p className="leading-relaxed text-muted">{reason}</p> : null}
      <Button onClick={onEdit}>Edit question</Button>
    </div>
  );
}

type ErrorNoticeProps = {
  message: string;
  partial: boolean;
  onRetry: () => void;
};

export function ErrorNotice({ message, partial, onRetry }: ErrorNoticeProps) {
  return (
    <div
      role="alert"
      className="mt-2.5 flex flex-col items-start gap-2 rounded-control border border-off-track-tint bg-card px-3 py-2.5"
    >
      <p className="inline-flex items-center gap-1.5 text-label font-semibold text-off-track">
        <ShapeMark shape="square" />
        {ERROR_LABEL}
      </p>
      <p className="text-ink">{message}</p>
      {partial ? <p className="text-caption text-muted">{PARTIAL_NOTE}</p> : null}
      <Button onClick={onRetry}>Retry</Button>
    </div>
  );
}
