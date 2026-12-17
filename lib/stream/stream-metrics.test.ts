import { describe, expect, it } from 'vitest';

import type { AnswerAction } from './answer-reducer';
import { createStreamMetrics } from './stream-metrics';

const START_MS = 1000;
const FIRST_TOKEN_MS = 1180;
const SECOND_TOKEN_MS = 1220;
const END_MS = 1500;

function tokenAction(value: string): AnswerAction {
  return { type: 'event', event: { type: 'token', value } };
}

function clockAt(...times: number[]) {
  const queue = [...times];
  return () => queue.shift() ?? Number.NaN;
}

describe('createStreamMetrics', () => {
  it('summarises a finished answer with time to first token and token count', () => {
    const observe = createStreamMetrics(clockAt(START_MS, FIRST_TOKEN_MS, END_MS));

    expect(observe(tokenAction('Germany '))).toBeNull();
    expect(observe(tokenAction('dipped'))).toBeNull();
    const report = observe({
      type: 'event',
      event: { type: 'done', kind: 'low_confidence', citations: [], confidence: 'low' },
    });

    expect(report).toEqual({
      type: 'stream',
      outcome: 'done',
      kind: 'low_confidence',
      timeToFirstTokenMs: FIRST_TOKEN_MS - START_MS,
      durationMs: END_MS - START_MS,
      tokenCount: 2,
    });
  });

  it('records a stop by the user', () => {
    const observe = createStreamMetrics(clockAt(START_MS, FIRST_TOKEN_MS, SECOND_TOKEN_MS));

    observe(tokenAction('Germany '));

    expect(observe({ type: 'stop' })).toMatchObject({
      outcome: 'stopped',
      kind: null,
      tokenCount: 1,
      durationMs: SECOND_TOKEN_MS - START_MS,
    });
  });

  it('records a failure before any token', () => {
    const observe = createStreamMetrics(clockAt(START_MS, END_MS));

    expect(observe({ type: 'fail', message: 'offline' })).toMatchObject({
      outcome: 'error',
      kind: 'error',
      timeToFirstTokenMs: null,
      tokenCount: 0,
    });
  });

  it('reports only once', () => {
    const observe = createStreamMetrics(clockAt(START_MS, END_MS, END_MS));

    observe({ type: 'stop' });

    expect(observe({ type: 'stop' })).toBeNull();
  });
});
