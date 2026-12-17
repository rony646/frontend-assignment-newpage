import { describe, expect, it } from 'vitest';

import type { StreamEvent } from '@/lib/schemas/stream';

import { answerReducer, initialAnswerState, type AnswerAction } from './answer-reducer';

const token = (value: string): AnswerAction => ({ type: 'event', event: { type: 'token', value } });
const event = (streamEvent: StreamEvent): AnswerAction => ({ type: 'event', event: streamEvent });

function run(actions: AnswerAction[]) {
  return actions.reduce(answerReducer, initialAnswerState);
}

describe('answerReducer', () => {
  it('concatenates tokens exactly and records the done payload', () => {
    const state = run([
      { type: 'start' },
      token('Germany '),
      token('dipped.  '),
      event({
        type: 'done',
        kind: 'normal',
        citations: [{ marketId: 'DE' }],
        confidence: 'high',
      }),
    ]);

    expect(state).toEqual({
      status: 'done',
      text: 'Germany dipped.  ',
      kind: 'normal',
      citations: [{ marketId: 'DE' }],
      confidence: 'high',
      errorMessage: null,
    });
  });

  it('keeps the partial text when stopped and ignores anything after', () => {
    const state = run([{ type: 'start' }, token('Half '), { type: 'stop' }, token('more')]);

    expect(state.status).toBe('stopped');
    expect(state.text).toBe('Half ');
  });

  it('ends in error when an error event arrives first', () => {
    const state = run([{ type: 'start' }, event({ type: 'error', message: 'Upstream failed' })]);

    expect(state.status).toBe('error');
    expect(state.kind).toBe('error');
    expect(state.errorMessage).toBe('Upstream failed');
    expect(state.text).toBe('');
  });

  it('keeps the partial text when the stream fails', () => {
    const state = run([{ type: 'start' }, token('Partial'), { type: 'fail', message: 'Broken' }]);

    expect(state).toMatchObject({ status: 'error', text: 'Partial', errorMessage: 'Broken' });
  });

  it('ignores stop when nothing is streaming', () => {
    expect(answerReducer(initialAnswerState, { type: 'stop' })).toBe(initialAnswerState);
  });

  it('resets everything on a new question', () => {
    const state = run([{ type: 'start' }, token('Old'), { type: 'stop' }, { type: 'start' }]);

    expect(state).toEqual({ ...initialAnswerState, status: 'streaming' });
  });
});
