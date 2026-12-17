import { Fragment, type ReactNode } from 'react';

import { placeCitations, type CitationResult, type CitationTarget } from '@/lib/data/citations';
import type { AnswerStatus } from '@/lib/stream/answer-reducer';
import type { AnswerKind, Confidence } from '@/lib/schemas/stream';

import { AbstainNotice, ErrorNotice, LowConfidenceNotice } from './AnswerNotices';
import { CitationChip } from './CitationChip';
import { ConfidenceBadge } from './ConfidenceBadge';
import { StreamingCaret, StreamingIndicator } from './StreamingIndicator';

type AnswerCardProps = {
  status: AnswerStatus;
  kind: AnswerKind | null;
  text: string;
  confidence: Confidence | null;
  citations: CitationResult[];
  errorMessage: string | null;
  onRetry: () => void;
  onEdit: () => void;
  onOpenCitation: (target: CitationTarget) => void;
  children?: ReactNode;
};

export const GENERATED_LABEL = 'Generated answer';

const WORD_PATTERN = /\S+/g;

function countWords(text: string): number {
  return text.match(WORD_PATTERN)?.length ?? 0;
}

type CitedTextProps = {
  text: string;
  citations: CitationResult[];
  onOpen: (target: CitationTarget) => void;
};

function CitedText({ text, citations, onOpen }: CitedTextProps) {
  return placeCitations(text, citations).map((sentence, index) => (
    <Fragment key={index}>
      {sentence.text.trimEnd()}
      {sentence.citations.map((citation, citationIndex) => (
        <CitationChip key={citationIndex} citation={citation} onOpen={onOpen} />
      ))}
      {sentence.text.slice(sentence.text.trimEnd().length)}
    </Fragment>
  ));
}

function AnswerText({
  text,
  citations,
  streaming,
  onOpen,
}: CitedTextProps & { streaming: boolean }) {
  const trimmed = text.trimEnd();
  if (!trimmed && !streaming) {
    return null;
  }
  return (
    <p className="leading-relaxed whitespace-pre-wrap">
      {citations.length > 0 ? (
        <CitedText text={trimmed} citations={citations} onOpen={onOpen} />
      ) : (
        trimmed
      )}
      {streaming ? <StreamingCaret /> : null}
    </p>
  );
}

export function AnswerCard({
  status,
  kind,
  text,
  confidence,
  citations,
  errorMessage,
  onRetry,
  onEdit,
  onOpenCitation,
  children,
}: AnswerCardProps) {
  const streaming = status === 'streaming';
  const finishedAs = status === 'done' ? kind : null;
  return (
    <article
      aria-label={GENERATED_LABEL}
      aria-busy={streaming}
      data-kind={kind ?? undefined}
      className="rounded-l-cell rounded-r-card border border-l-3 border-ai-line border-l-accent bg-ai-tint px-3.5 py-3"
    >
      <header className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-caption font-semibold text-ai-ink">{GENERATED_LABEL}</span>
        <ConfidenceBadge status={status} confidence={confidence} />
      </header>
      {finishedAs === 'low_confidence' ? <LowConfidenceNotice /> : null}
      {finishedAs === 'abstain' ? (
        <AbstainNotice reason={text.trim()} onEdit={onEdit} />
      ) : (
        <AnswerText
          text={text}
          citations={citations}
          streaming={streaming}
          onOpen={onOpenCitation}
        />
      )}
      {streaming ? <StreamingIndicator wordCount={countWords(text)} /> : null}
      {status === 'stopped' ? (
        <p className="mt-2.5 text-caption text-muted">Stopped. The answer above is partial.</p>
      ) : null}
      {status === 'error' ? (
        <ErrorNotice
          message={errorMessage ?? ''}
          partial={text.trim().length > 0}
          onRetry={onRetry}
        />
      ) : null}
      {children}
    </article>
  );
}
