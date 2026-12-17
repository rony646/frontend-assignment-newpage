import type { AnswerStatus } from '@/lib/stream/answer-reducer';
import type { Confidence } from '@/lib/schemas/stream';

type ConfidenceBadgeProps = {
  status: AnswerStatus;
  confidence: Confidence | null;
};

type BadgeContent = {
  mark: string;
  label: string;
};

const RATED: Record<Confidence, BadgeContent> = {
  high: { mark: '●', label: 'High confidence' },
  medium: { mark: '◐', label: 'Medium confidence' },
  low: { mark: '△', label: 'Low confidence' },
};

const PENDING: BadgeContent = { mark: '○', label: 'Confidence pending' };
const NOT_RATED: BadgeContent = { mark: '–', label: 'Confidence not rated' };

function badgeContent(status: AnswerStatus, confidence: Confidence | null): BadgeContent {
  if (confidence) {
    return RATED[confidence];
  }
  return status === 'streaming' ? PENDING : NOT_RATED;
}

export function ConfidenceBadge({ status, confidence }: ConfidenceBadgeProps) {
  const { mark, label } = badgeContent(status, confidence);
  const quiet = confidence === null || confidence === 'low';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2 py-0.5 text-caption ${quiet ? 'text-muted' : 'text-ink'}`}
    >
      <span aria-hidden>{mark}</span>
      {label}
    </span>
  );
}
