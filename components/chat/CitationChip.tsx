import { FOCUS_RING } from '@/components/ui/focus';
import type { CitationResult, CitationTarget } from '@/lib/data/citations';

type CitationChipProps = {
  citation: CitationResult;
  onOpen: (target: CitationTarget) => void;
};

const UNRESOLVED_MARK = '△';
const CHIP =
  'mx-0.5 inline-flex items-center gap-1 rounded-small border bg-card px-1.5 align-[1px] text-caption whitespace-nowrap';

export function CitationChip({ citation, onOpen }: CitationChipProps) {
  if (citation.status === 'resolved') {
    return (
      <button
        type="button"
        aria-label={`Source: ${citation.code}`}
        title={`Open ${citation.name}`}
        onClick={() => onOpen(citation.target)}
        className={`${CHIP} border-line text-muted hover:border-accent hover:text-accent ${FOCUS_RING}`}
      >
        {citation.code}
      </button>
    );
  }
  return (
    <span title={citation.reason} className={`${CHIP} border-dashed border-at-risk text-at-risk`}>
      <span aria-hidden>{UNRESOLVED_MARK}</span>
      <span className="sr-only">Source: </span>
      {citation.code}
    </span>
  );
}
