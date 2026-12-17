import type { ReactNode } from 'react';

import type { AnswerStatus } from '@/lib/stream/answer-reducer';
import type { Confidence } from '@/lib/schemas/stream';

import { ConfidenceBadge } from './ConfidenceBadge';
import { StreamingCaret, StreamingIndicator } from './StreamingIndicator';

type AnswerCardProps = {
  status: AnswerStatus;
  text: string;
  confidence: Confidence | null;
  children?: ReactNode;
};

export const GENERATED_LABEL = 'Generated answer';

const WORD_PATTERN = /\S+/g;

function countWords(text: string): number {
  return text.match(WORD_PATTERN)?.length ?? 0;
}

export function AnswerCard({ status, text, confidence, children }: AnswerCardProps) {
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
        {text.trimEnd()}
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
