import type { StreamMetricsReport, StreamOutcome } from '@/lib/schemas/observability';
import type { AnswerKind } from '@/lib/schemas/stream';

import type { AnswerAction } from './answer-reducer';

export type Clock = () => number;

export type ObserveStream = (action: AnswerAction) => StreamMetricsReport | null;

type Settlement = { outcome: StreamOutcome; kind: AnswerKind | null };

function settlementOf(action: AnswerAction): Settlement | null {
  switch (action.type) {
    case 'start':
      return null;
    case 'stop':
      return { outcome: 'stopped', kind: null };
    case 'fail':
      return { outcome: 'error', kind: 'error' };
    case 'event':
      switch (action.event.type) {
        case 'token':
          return null;
        case 'done':
          return { outcome: 'done', kind: action.event.kind };
        case 'error':
          return { outcome: 'error', kind: 'error' };
      }
  }
}

function isToken(action: AnswerAction): boolean {
  return action.type === 'event' && action.event.type === 'token';
}

export function createStreamMetrics(now: Clock): ObserveStream {
  const startedAt = now();
  let firstTokenAt: number | null = null;
  let tokenCount = 0;
  let settled = false;

  return (action) => {
    if (settled) return null;
    if (isToken(action)) {
      tokenCount += 1;
      firstTokenAt ??= now();
      return null;
    }
    const settlement = settlementOf(action);
    if (!settlement) return null;
    settled = true;
    return {
      type: 'stream',
      ...settlement,
      timeToFirstTokenMs: firstTokenAt === null ? null : firstTokenAt - startedAt,
      durationMs: now() - startedAt,
      tokenCount,
    };
  };
}
