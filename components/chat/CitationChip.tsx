import type { CitationResult } from '@/lib/data/citations';

type CitationChipProps = {
  citation: CitationResult;
};

const UNRESOLVED_MARK = '△';

export function CitationChip({ citation }: CitationChipProps) {
  const resolved = citation.status === 'resolved';
  return (
    <span
      title={resolved ? citation.name : citation.reason}
      className={`mx-0.5 inline-flex items-center gap-1 rounded-small border bg-card px-1.5 align-[1px] text-caption whitespace-nowrap ${resolved ? 'border-line text-muted' : 'border-dashed border-at-risk text-at-risk'}`}
    >
      {resolved ? null : <span aria-hidden>{UNRESOLVED_MARK}</span>}
      <span className="sr-only">Source: </span>
      {citation.code}
    </span>
  );
}
