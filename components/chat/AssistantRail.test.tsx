import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SUGGESTED_QUESTIONS } from '@/lib/data/suggested-questions';
import type { StreamEvent } from '@/lib/schemas/stream';

import { AssistantRail } from './AssistantRail';

const encoder = new TextEncoder();
const QUESTION = 'Why did Germany dip in March?';

type FakeStream = {
  send: (event: StreamEvent) => Promise<void>;
  requests: string[];
};

function fakeStream(): FakeStream {
  let controller: ReadableStreamDefaultController<Uint8Array> | null = null;
  const requests: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (_input, init) => {
      requests.push(String(init?.body));
      const body = new ReadableStream<Uint8Array>({
        start(streamController) {
          controller = streamController;
          init?.signal?.addEventListener('abort', () =>
            streamController.error(new DOMException('Aborted', 'AbortError')),
          );
        },
      });
      return new Response(body);
    }),
  );
  return {
    requests,
    send: async (event) => {
      await act(async () => {
        await vi.waitFor(() => expect(controller).not.toBeNull());
        controller?.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      });
    },
  };
}

function answerCard() {
  return screen.getByRole('article', { name: 'Generated answer' });
}

function askQuestion() {
  fireEvent.change(screen.getByLabelText('Ask about the data'), { target: { value: QUESTION } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('AssistantRail', () => {
  it('states the scope it is reading', () => {
    render(<AssistantRail scopeLabel="Germany · May 2026" />);
    expect(screen.getByText('Reading: Germany · May 2026')).toBeDefined();
  });

  it('grows the answer token by token and keeps the partial text after Stop', async () => {
    const stream = fakeStream();
    render(<AssistantRail scopeLabel="Portfolio · May 2026" />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Germany ' });
    expect(within(answerCard()).getByText(/^Germany$/)).toBeDefined();
    await stream.send({ type: 'token', value: 'fell sharply ' });
    expect(within(answerCard()).getByText(/^Germany fell sharply$/)).toBeDefined();

    expect(screen.queryByRole('button', { name: 'Send' })).toBeNull();
    expect(within(answerCard()).getByText('Confidence pending')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));

    expect(screen.queryByRole('button', { name: 'Stop' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDefined();
    expect(within(answerCard()).getByText(/^Germany fell sharply$/)).toBeDefined();
    expect(within(answerCard()).getByText('Confidence not rated')).toBeDefined();
    expect(within(answerCard()).getByText(/partial/)).toBeDefined();
  });

  it('shows the confidence the stream reports once the answer is done', async () => {
    const stream = fakeStream();
    render(<AssistantRail scopeLabel="Portfolio · May 2026" />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Germany dipped.' });
    await stream.send({ type: 'done', kind: 'normal', citations: [], confidence: 'high' });

    expect(within(answerCard()).getByText('High confidence')).toBeDefined();
    expect(within(answerCard()).getByText('Generated answer')).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Stop' })).toBeNull();
  });

  it('asks a suggested question when it is picked', () => {
    const stream = fakeStream();
    render(<AssistantRail scopeLabel="Portfolio · May 2026" />);
    const [first] = SUGGESTED_QUESTIONS;

    fireEvent.click(screen.getByRole('button', { name: first?.question }));

    expect(stream.requests).toEqual([JSON.stringify({ question: first?.question })]);
    expect(screen.getByText(first?.question ?? '', { selector: 'p' })).toBeDefined();
  });
});
