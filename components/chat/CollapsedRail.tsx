import type { Ref } from 'react';

import { FOCUS_RING } from '@/components/ui/focus';

import { RailToggleIcon } from './RailToggleIcon';

type CollapsedRailProps = {
  visible: boolean;
  streaming: boolean;
  controlsId: string;
  buttonRef: Ref<HTMLButtonElement>;
  onExpand: () => void;
};

export function CollapsedRail({
  visible,
  streaming,
  controlsId,
  buttonRef,
  onExpand,
}: CollapsedRailProps) {
  return (
    <div
      className={`absolute inset-0 hidden flex-col items-center gap-3 py-3.5 ${visible ? 'xl:flex' : ''}`}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={false}
        aria-controls={controlsId}
        aria-label="Expand assistant"
        onClick={onExpand}
        className={`rounded-small border border-line p-1.5 text-muted transition-colors hover:bg-line-soft hover:text-ink ${FOCUS_RING}`}
      >
        <RailToggleIcon direction="expand" />
      </button>
      <span className="rounded-small border border-ai-line bg-ai-tint px-1.5 py-0.5 text-caption font-semibold text-ai-ink">
        AI
      </span>
      <span aria-hidden className="text-section [writing-mode:vertical-rl]">
        Assistant
      </span>
      {streaming ? (
        <span className="flex flex-col items-center gap-1.5 text-caption text-muted">
          <span aria-hidden className="size-1.5 rounded-full bg-accent motion-safe:animate-pulse" />
          <span className="sr-only">Answering</span>
        </span>
      ) : null}
    </div>
  );
}
