import { Fragment, type ReactNode } from 'react';

import { placeCitations, type CitationResult } from '@/lib/data/citations';
import type { AnswerStatus } from '@/lib/stream/answer-reducer';
import type { Confidence } from '@/lib/schemas/stream';

import { CitationChip } from './CitationChip';
import { ConfidenceBadge } from './ConfidenceBadge';
import { StreamingCaret, StreamingIndicator } from './StreamingIndicator';

type AnswerCardProps = {
  status: AnswerStatus;
  text: string;
  confidence: Confidence | null;
  citations: CitationResult[];
  children?: ReactNode;
};

export const GENERATED_LABEL = 'Generated answer';

const WORD_PATTERN = /\S+/g;

function countWords(text: string): number {
  return text.match(WORD_PATTERN)?.length ?? 0;
}

function CitedText({ text, citations }: { text: string; citations: CitationResult[] }) {
  return placeCitations(text, citations).map((sentence, index) => (
    <Fragment key={index}>
      {sentence.text.trimEnd()}
      {sentence.citations.map((citation, citationIndex) => (
        <CitationChip key={citationIndex} citation={citation} />
      ))}
      {sentence.text.slice(sentence.text.trimEnd().length)}
    </Fragment>
  ));
}

export function AnswerCard({ status, text, confidence, citations, children }: AnswerCardProps) {
  const streaming = status === 'streaming';
  return (
    <article
      aria-label={GENERATED_LABEL}
      aria-busy={streaming}
      className="rounded-l-cell rounded-r-card border border-l-3 border-ai-line border-l-accent bg-ai-tint px-3.5 py-3"
    >
      <header className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-caption font-semibold text-ai-ink">{GENERATED_LABEL}</span>
        <ConfidenceBadge status={status} confidence={confidence} />
      </header>
      <p className="leading-relaxed whitespace-pre-wrap">
        {citations.length > 0 ? (
          <CitedText text={text.trimEnd()} citations={citations} />
        ) : (
          text.trimEnd()
        )}
        {streaming ? <StreamingCaret /> : null}
      </p>
      {streaming ? <StreamingIndicator wordCount={countWords(text)} /> : null}
      {status === 'stopped' ? (
        <p className="mt-2.5 text-caption text-muted">Stopped. The answer above is partial.</p>
      ) : null}
      {children}
    </article>
  );
}
