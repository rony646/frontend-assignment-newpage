'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';

import { FOCUS_RING } from '@/components/ui/focus';

import { resolveCitations } from '@/lib/data/citations';
import { chatScope, sameScope, scopeLabel } from '@/lib/data/selection';
import { SUGGESTED_QUESTIONS } from '@/lib/data/suggested-questions';
import type { ChatRequest } from '@/lib/schemas/chat';
import type { AnswerState } from '@/lib/stream/answer-reducer';
import { setRailCollapsed, useRailCollapsed } from '@/lib/layout/use-rail-collapsed';
import { useAnswerStream } from '@/lib/stream/use-answer-stream';
import { useUrlCatalog, useUrlState } from '@/lib/url/use-url-state';

import { AnswerCard } from './AnswerCard';
import { AskedScope } from './AskedScope';
import { CollapsedRail } from './CollapsedRail';
import { Composer } from './Composer';
import { EvidenceBlock } from './EvidenceBlock';
import { RailToggleIcon } from './RailToggleIcon';

const SUGGESTIONS = SUGGESTED_QUESTIONS.map((suggestion) => suggestion.question);

function showsEvidence(answer: AnswerState): boolean {
  return answer.status === 'done' && answer.kind !== 'abstain';
}

export function AssistantRail() {
  const headingId = useId();
  const contentId = useId();
  const { collapsed } = useRailCollapsed();
  const collapseRef = useRef<HTMLButtonElement>(null);
  const expandRef = useRef<HTMLButtonElement>(null);
  const focusAfterToggle = useRef(false);
  const answer = useAnswerStream();
  const [asked, setAsked] = useState<ChatRequest | null>(null);
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const streaming = answer.status === 'streaming';
  const catalog = useUrlCatalog();
  const url = useUrlState();
  const { openScope } = url;
  const scope = chatScope(url);
  const currentLabel = scopeLabel(scope, catalog);
  const citations = useMemo(
    () => resolveCitations(answer.citations, catalog),
    [answer.citations, catalog],
  );

  useEffect(() => {
    if (!focusAfterToggle.current) return;
    focusAfterToggle.current = false;
    (collapsed ? expandRef : collapseRef).current?.focus();
  }, [collapsed]);

  function toggle(next: boolean) {
    focusAfterToggle.current = true;
    setRailCollapsed(next);
  }

  function send(request: ChatRequest) {
    setAsked(request);
    answer.ask(request);
  }

  function retry() {
    if (asked) send(asked);
  }

  function editQuestion() {
    setDraft(asked?.question ?? '');
    inputRef.current?.focus();
  }

  return (
    <aside
      aria-labelledby={headingId}
      className="relative flex min-h-96 flex-col rounded-card border border-line bg-card shadow-card xl:sticky xl:top-7.5 xl:h-[calc(100vh-3.75rem)] xl:overflow-hidden"
    >
      <CollapsedRail
        visible={collapsed}
        streaming={streaming}
        controlsId={contentId}
        buttonRef={expandRef}
        onExpand={() => toggle(false)}
      />
      <div
        id={contentId}
        className={`flex flex-1 flex-col xl:h-full xl:w-[402px] xl:transition-[opacity,visibility] ${collapsed ? 'xl:invisible xl:opacity-0' : ''}`}
      >
        <header className="flex flex-wrap items-center gap-2 border-b border-line-soft px-4 py-3.5">
          <h2 id={headingId} className="text-section">
            Assistant
          </h2>
          <span className="rounded-small border border-ai-line bg-ai-tint px-1.5 py-0.5 text-caption font-semibold text-ai-ink">
            AI
          </span>
          <span className="ml-auto text-caption text-muted">Reading: {currentLabel}</span>
          <button
            ref={collapseRef}
            type="button"
            aria-expanded={!collapsed}
            aria-controls={contentId}
            aria-label="Collapse assistant"
            onClick={() => toggle(true)}
            className={`hidden rounded-small border border-line p-1.5 text-muted transition-colors hover:bg-line-soft hover:text-ink xl:inline-flex ${FOCUS_RING}`}
          >
            <RailToggleIcon direction="collapse" />
          </button>
        </header>
        <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-4">
          {asked ? (
            <div className="flex flex-col gap-1">
              <p className="max-w-[86%] self-end rounded-card rounded-br-cell bg-line-soft px-3 py-2">
                {asked.question}
              </p>
              <AskedScope
                askedLabel={scopeLabel(asked.scope, catalog)}
                movedTo={sameScope(asked.scope, scope) ? null : currentLabel}
                onReturn={() => openScope(asked.scope)}
              />
            </div>
          ) : (
            <p className="text-muted">
              Ask about the markets on screen. Answers are generated and carry a confidence rating.
            </p>
          )}
          {answer.status === 'idle' ? null : (
            <AnswerCard
              status={answer.status}
              kind={answer.kind}
              text={answer.text}
              confidence={answer.confidence}
              citations={citations}
              errorMessage={answer.errorMessage}
              onRetry={retry}
              onEdit={editQuestion}
              onOpenCitation={openScope}
            >
              {showsEvidence(answer) ? (
                <EvidenceBlock citations={citations} onOpen={openScope} />
              ) : null}
            </AnswerCard>
          )}
        </div>
        <Composer
          streaming={streaming}
          draft={draft}
          onDraftChange={setDraft}
          inputRef={inputRef}
          suggestions={SUGGESTIONS}
          onAsk={(question) => send({ question, scope })}
          onStop={answer.stop}
        />
        <p className="px-3.5 pb-3 text-center text-caption text-faint">
          Answers are generated from the dataset and can be wrong. Check them against the panels.
        </p>
      </div>
    </aside>
  );
}
