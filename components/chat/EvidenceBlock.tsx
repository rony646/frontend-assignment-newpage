import { useId } from 'react';

import { FOCUS_RING } from '@/components/ui/focus';
import type { CitationResult, CitationTarget } from '@/lib/data/citations';

type EvidenceBlockProps = {
  citations: CitationResult[];
  onOpen: (target: CitationTarget) => void;
};

export const NO_SOURCES_LABEL = 'No sources cited';

function heading(count: number): string {
  if (count === 0) {
    return NO_SOURCES_LABEL;
  }
  return `Evidence · ${count} ${count === 1 ? 'source' : 'sources'}`;
}

function EvidenceRow({
  citation,
  onOpen,
}: {
  citation: CitationResult;
  onOpen: EvidenceBlockProps['onOpen'];
}) {
  return (
    <li className="flex items-baseline gap-2 py-1.5">
      <span className="min-w-0 flex-1">
        <span className={citation.status === 'resolved' ? 'text-ink' : 'text-at-risk'}>
          {citation.status === 'resolved' ? citation.name : `Unresolved source: ${citation.name}`}
        </span>
        {citation.hint ? (
          <span className="block text-caption text-muted">{citation.hint}</span>
        ) : null}
        {citation.status === 'unresolved' ? (
          <span className="block text-caption text-muted">{citation.reason}</span>
        ) : null}
      </span>
      {citation.status === 'resolved' ? (
        <button
          type="button"
          aria-label={`Open ${citation.name}`}
          onClick={() => onOpen(citation.target)}
          className={`shrink-0 rounded-cell px-1 text-label font-semibold text-accent hover:underline ${FOCUS_RING}`}
        >
          Open <span aria-hidden>→</span>
        </button>
      ) : null}
    </li>
  );
}

export function EvidenceBlock({ citations, onOpen }: EvidenceBlockProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="mt-3 border-t border-ai-line pt-2.5">
      <h3 id={headingId} className="text-caption font-semibold tracking-wide text-muted uppercase">
        {heading(citations.length)}
      </h3>
      {citations.length === 0 ? (
        <p className="pt-1.5 text-faint">Nothing in the data was cited for this answer.</p>
      ) : (
        <ul className="divide-y divide-line-soft">
          {citations.map((citation, index) => (
            <EvidenceRow key={index} citation={citation} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </section>
  );
}
