import { afterEach, describe, expect, it, vi } from 'vitest';

import { pickFixture, toStreamEvents } from '@/lib/data/fixtures';
import type { StreamEvent } from '@/lib/schemas/stream';

import { answerReducer, initialAnswerState, type AnswerAction } from './answer-reducer';
import {
  CHAT_ENDPOINT,
  ENDED_EARLY_MESSAGE,
  MALFORMED_EVENT_MESSAGE,
  REQUEST_FAILED_MESSAGE,
  readAnswerStream,
} from './read-answer-stream';

const AWKWARD_CHUNK_SIZE = 7;
const SERVER_ERROR_STATUS = 500;
const encoder = new TextEncoder();
const PORTFOLIO_SCOPE = { regionId: null, marketId: null, productId: null, period: '2026-05' };

function requestFor(question: string) {
  return { question, scope: PORTFOLIO_SCOPE };
}

function sse(payloads: string[]): string {
  return payloads.map((payload) => `data: ${payload}\n\n`).join('');
}

function sseOf(events: StreamEvent[]): string {
  return sse(events.map((event) => JSON.stringify(event)));
}

function chunked(text: string, size: number): ReadableStream<Uint8Array> {
  const bytes = encoder.encode(text);
  return new ReadableStream({
    start(controller) {
      for (let offset = 0; offset < bytes.length; offset += size) {
        controller.enqueue(bytes.slice(offset, offset + size));
      }
      controller.close();
    },
  });
}

function stubFetch(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function read(question = 'question') {
  const actions: AnswerAction[] = [];
  await readAnswerStream(requestFor(question), new AbortController().signal, (action) =>
    actions.push(action),
  );
  return [{ type: 'start' } satisfies AnswerAction, ...actions].reduce(
    answerReducer,
    initialAnswerState,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('readAnswerStream', () => {
  it('rebuilds the fixture text exactly from awkwardly split chunks', async () => {
    const fixture = pickFixture('Why did Germany dip?');
    if (fixture.kind === 'error') throw new Error('Expected an answer fixture');
    const fetchMock = stubFetch(
      new Response(chunked(sseOf(toStreamEvents(fixture)), AWKWARD_CHUNK_SIZE)),
    );

    const state = await read('Why did Germany dip?');

    expect(state.status).toBe('done');
    expect(state.text).toBe(fixture.answer.text);
    expect(state.citations).toEqual(fixture.answer.citations);
    expect(fetchMock).toHaveBeenCalledWith(
      CHAT_ENDPOINT,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(requestFor('Why did Germany dip?')),
      }),
    );
  });

  it('keeps multi-byte characters intact when a chunk splits them', async () => {
    const text = 'Café São Paulo 🌍 ';
    stubFetch(
      new Response(
        chunked(
          sseOf([
            { type: 'token', value: text },
            { type: 'done', kind: 'normal', citations: [], confidence: 'high' },
          ]),
          1,
        ),
      ),
    );

    expect((await read()).text).toBe(text);
  });

  it('stops at an invalid event and keeps what arrived before it', async () => {
    stubFetch(
      new Response(
        sse([
          JSON.stringify({ type: 'token', value: 'Before ' }),
          '{"type":"token"}',
          JSON.stringify({ type: 'token', value: 'after' }),
        ]),
      ),
    );

    const state = await read();

    expect(state).toMatchObject({
      status: 'error',
      text: 'Before ',
      errorMessage: MALFORMED_EVENT_MESSAGE,
    });
  });

  it('treats a payload that is not JSON as invalid', async () => {
    stubFetch(new Response(sse(['not json'])));

    expect((await read()).errorMessage).toBe(MALFORMED_EVENT_MESSAGE);
  });

  it('reports a stream that closes without a done event', async () => {
    stubFetch(new Response(sseOf([{ type: 'token', value: 'Cut ' }])));

    expect(await read()).toMatchObject({ status: 'error', errorMessage: ENDED_EARLY_MESSAGE });
  });

  it('drops an event cut off mid-way and reports the early end', async () => {
    stubFetch(new Response(`${sseOf([{ type: 'token', value: 'Kept ' }])}data: {"type":"tok`));

    expect(await read()).toMatchObject({
      status: 'error',
      text: 'Kept ',
      errorMessage: ENDED_EARLY_MESSAGE,
    });
  });

  it('keeps the text so far when the connection drops mid-answer', async () => {
    const chunks = [encoder.encode(sseOf([{ type: 'token', value: 'Germany fell ' }]))];
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        const chunk = chunks.shift();
        if (chunk) controller.enqueue(chunk);
        else controller.error(new TypeError('network error'));
      },
    });
    stubFetch(new Response(body));

    expect(await read()).toMatchObject({
      status: 'error',
      text: 'Germany fell ',
      errorMessage: REQUEST_FAILED_MESSAGE,
    });
  });

  it('reports a request that never reaches the server', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline')));

    expect(await read()).toMatchObject({ status: 'error', errorMessage: REQUEST_FAILED_MESSAGE });
  });

  it('reports a failed response', async () => {
    stubFetch(new Response('nope', { status: SERVER_ERROR_STATUS }));

    expect((await read()).errorMessage).toBe(REQUEST_FAILED_MESSAGE);
  });

  it('reports nothing once aborted', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockRejectedValue(new DOMException('Aborted', 'AbortError')),
    );
    const controller = new AbortController();
    controller.abort();
    const onAction = vi.fn();

    await readAnswerStream(requestFor('question'), controller.signal, onAction);

    expect(onAction).not.toHaveBeenCalled();
  });
});
