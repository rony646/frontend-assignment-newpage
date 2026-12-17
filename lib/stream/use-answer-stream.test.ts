import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useAnswerStream } from './use-answer-stream';

const encoder = new TextEncoder();
const PORTFOLIO_SCOPE = { regionId: null, marketId: null, productId: null, period: '2026-05' };

function requestFor(question: string) {
  return { question, scope: PORTFOLIO_SCOPE };
}

function tokenChunk(value: string): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify({ type: 'token', value })}\n\n`);
}

function openStream(signal: AbortSignal, chunks: Uint8Array[]): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(chunk));
      signal.addEventListener('abort', () =>
        controller.error(new DOMException('Aborted', 'AbortError')),
      );
    },
  });
}

function stubOpenStream(chunks: Uint8Array[]) {
  const signals: AbortSignal[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (_input, init) => {
      const signal = init?.signal ?? new AbortController().signal;
      signals.push(signal);
      return new Response(openStream(signal, chunks));
    }),
  );
  return signals;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useAnswerStream', () => {
  it('aborts the request on stop and keeps the partial text', async () => {
    const signals = stubOpenStream([tokenChunk('Germany '), tokenChunk('dipped')]);
    const { result } = renderHook(() => useAnswerStream());

    act(() => result.current.ask(requestFor('Why did Germany dip?')));
    await waitFor(() => expect(result.current.text).toBe('Germany dipped'));
    expect(result.current.status).toBe('streaming');

    act(() => result.current.stop());

    expect(signals[0]?.aborted).toBe(true);
    expect(result.current.status).toBe('stopped');
    expect(result.current.text).toBe('Germany dipped');
    expect(result.current.errorMessage).toBeNull();
  });

  it('sends a stream summary to the vitals endpoint when the user stops', async () => {
    stubOpenStream([tokenChunk('Germany '), tokenChunk('dipped')]);
    const beacon = vi.fn<Navigator['sendBeacon']>(() => true);
    vi.stubGlobal('navigator', { ...navigator, sendBeacon: beacon });
    const { result } = renderHook(() => useAnswerStream());

    act(() => result.current.ask(requestFor('Why did Germany dip?')));
    await waitFor(() => expect(result.current.text).toBe('Germany dipped'));
    act(() => result.current.stop());

    expect(beacon).toHaveBeenCalledTimes(1);
    const [endpoint, data] = beacon.mock.calls[0] ?? [];
    expect(endpoint).toBe('/api/vitals');
    expect(data instanceof Blob ? JSON.parse(await data.text()) : null).toMatchObject({
      type: 'stream',
      outcome: 'stopped',
      tokenCount: 2,
      timeToFirstTokenMs: expect.any(Number),
    });
  });

  it('aborts the previous request when a new question is asked', async () => {
    const signals = stubOpenStream([tokenChunk('First')]);
    const { result } = renderHook(() => useAnswerStream());

    act(() => result.current.ask(requestFor('first')));
    await waitFor(() => expect(result.current.text).toBe('First'));
    act(() => result.current.ask(requestFor('second')));

    expect(signals[0]?.aborted).toBe(true);
    await waitFor(() => expect(result.current.text).toBe('First'));
    expect(result.current.status).toBe('streaming');
    expect(signals[1]?.aborted).toBe(false);
  });

  it('aborts the request on unmount', async () => {
    const signals = stubOpenStream([tokenChunk('Hi')]);
    const { result, unmount } = renderHook(() => useAnswerStream());

    act(() => result.current.ask(requestFor('question')));
    await waitFor(() => expect(result.current.text).toBe('Hi'));
    unmount();

    expect(signals[0]?.aborted).toBe(true);
  });
});
