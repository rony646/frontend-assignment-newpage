import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { dataset } from '@/lib/data/dataset';
import { SUGGESTED_QUESTIONS } from '@/lib/data/suggested-questions';
import type { StreamEvent } from '@/lib/schemas/stream';
import { ENDED_EARLY_MESSAGE, REQUEST_FAILED_MESSAGE } from '@/lib/stream/read-answer-stream';
import { UrlStateProvider } from '@/lib/url/use-url-state';
import { navigation, setQuery } from '@/tests/support/navigation';

import { AssistantRail as Rail } from './AssistantRail';

vi.mock(
  'next/navigation',
  async () => (await import('@/tests/support/navigation')).navigationModule,
);

function AssistantRail() {
  return (
    <UrlStateProvider catalog={dataset}>
      <Rail />
    </UrlStateProvider>
  );
}

const PORTFOLIO_SCOPE = { regionId: null, marketId: null, productId: null, period: '2026-05' };
const GERMANY_MARCH = { regionId: 'eu', marketId: 'de', productId: null, period: '2026-03' };

const encoder = new TextEncoder();
const QUESTION = 'Why did Germany dip in March?';

type FakeStream = {
  send: (event: StreamEvent) => Promise<void>;
  close: () => Promise<void>;
  drop: () => Promise<void>;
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
    close: async () => {
      await act(async () => {
        await vi.waitFor(() => expect(controller).not.toBeNull());
        controller?.close();
      });
    },
    drop: async () => {
      await act(async () => {
        await vi.waitFor(() => expect(controller).not.toBeNull());
        controller?.error(new TypeError('network error'));
      });
    },
  };
}

function answerCard() {
  return screen.getByRole('article', { name: 'Generated answer' });
}

function evidence() {
  return within(answerCard()).getByRole('region', { name: /evidence|no sources/i });
}

function askQuestion() {
  fireEvent.change(screen.getByLabelText('Ask about the data'), { target: { value: QUESTION } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
}

afterEach(() => {
  cleanup();
  setQuery('');
  vi.unstubAllGlobals();
  window.localStorage.clear();
});

describe('AssistantRail', () => {
  it('collapses and expands, moving focus to the control that brings it back', async () => {
    render(<AssistantRail />);

    fireEvent.click(screen.getByRole('button', { name: 'Collapse assistant' }));
    const expand = screen.getByRole('button', { name: 'Expand assistant' });
    await waitFor(() => expect(document.activeElement).toBe(expand));
    expect(expand.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(expand);
    const collapse = screen.getByRole('button', { name: 'Collapse assistant' });
    await waitFor(() => expect(document.activeElement).toBe(collapse));
    expect(collapse.getAttribute('aria-expanded')).toBe('true');
  });

  it('remembers that it was collapsed on the next visit', () => {
    const { unmount } = render(<AssistantRail />);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse assistant' }));
    unmount();

    render(<AssistantRail />);
    expect(
      screen.getByRole('button', { name: 'Collapse assistant' }).getAttribute('aria-expanded'),
    ).toBe('false');
  });

  it('keeps streaming while collapsed and says it is answering', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();
    fireEvent.click(screen.getByRole('button', { name: 'Collapse assistant' }));

    await stream.send({ type: 'token', value: 'Germany ' });
    expect(screen.getByText('Answering')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Expand assistant' }));
    expect(within(answerCard()).getByText(/Germany/)).toBeDefined();
  });

  it('states the scope it is reading from the URL', () => {
    setQuery('market=de');
    render(<AssistantRail />);
    expect(screen.getByText('Reading: Germany · May 2026')).toBeDefined();
  });

  it('grows the answer token by token and keeps the partial text after Stop', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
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
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Germany dipped.' });
    await stream.send({ type: 'done', kind: 'normal', citations: [], confidence: 'high' });

    expect(within(answerCard()).getByText('High confidence')).toBeDefined();
    expect(within(answerCard()).getByText('Generated answer')).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Stop' })).toBeNull();
  });

  it('asks a suggested question when it is picked', () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    const [first] = SUGGESTED_QUESTIONS;

    fireEvent.click(screen.getByRole('button', { name: first?.question }));

    expect(stream.requests).toEqual([
      JSON.stringify({ question: first?.question, scope: PORTFOLIO_SCOPE }),
    ]);
    expect(screen.getByText(first?.question ?? '', { selector: 'p' })).toBeDefined();
  });

  it('places a chip next to the claim and lists the evidence once the answer is done', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Germany dipped in March. ' });
    await stream.send({ type: 'token', value: 'The rest held.' });
    expect(within(answerCard()).queryByText('DE · Mar 2026')).toBeNull();
    await stream.send({
      type: 'done',
      kind: 'normal',
      citations: [{ marketId: 'de', period: '2026-03', label: 'Germany, March dip' }],
      confidence: 'high',
    });

    expect(within(answerCard()).getByText('DE · Mar 2026')).toBeDefined();
    expect(within(evidence()).getByText('Evidence · 1 source')).toBeDefined();
    expect(within(evidence()).getByText('Germany, Europe · Mar 2026')).toBeDefined();
    expect(within(evidence()).getByText('Germany, March dip')).toBeDefined();
  });

  it('moves the dashboard to the evidence when a source is opened', async () => {
    setQuery('region=apac');
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Veltrix fell in Germany.' });
    await stream.send({
      type: 'done',
      kind: 'normal',
      citations: [{ marketId: 'de', productId: 'veltrix', period: '2026-03' }],
      confidence: 'high',
    });
    fireEvent.click(
      within(evidence()).getByRole('button', { name: 'Open Germany, Europe · Veltrix · Mar 2026' }),
    );

    expect(navigation.push).toHaveBeenCalledWith('/?market=de&product=veltrix&period=2026-03', {
      scroll: false,
    });
  });

  it('marks an unknown source as unresolved without an Open control', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Atlantis grew.' });
    await stream.send({
      type: 'done',
      kind: 'normal',
      citations: [{ marketId: 'atlantis', period: '2026-05' }],
      confidence: 'medium',
    });

    expect(within(evidence()).getByText('Unresolved source: atlantis · 2026-05')).toBeDefined();
    expect(within(evidence()).queryByRole('button')).toBeNull();
  });

  it('says so when a finished answer cites no sources', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Hard to say.' });
    await stream.send({ type: 'done', kind: 'low_confidence', citations: [], confidence: 'low' });

    expect(within(evidence()).getByText('No sources cited')).toBeDefined();
  });

  it('keeps a normal answer free of uncertainty markers', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Germany dipped.' });
    await stream.send({ type: 'done', kind: 'normal', citations: [], confidence: 'high' });

    expect(answerCard().dataset.kind).toBe('normal');
    expect(within(answerCard()).queryByText('Uncertain answer')).toBeNull();
    expect(within(answerCard()).queryByRole('alert')).toBeNull();
  });

  it('marks a low confidence answer as uncertain and keeps its text and evidence', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Italy is likely the cause.' });
    await stream.send({
      type: 'done',
      kind: 'low_confidence',
      citations: [{ marketId: 'it', period: '2026-05' }],
      confidence: 'low',
    });

    expect(answerCard().dataset.kind).toBe('low_confidence');
    expect(within(answerCard()).getByText('Uncertain answer')).toBeDefined();
    expect(within(answerCard()).getByText('Low confidence')).toBeDefined();
    expect(within(answerCard()).getByText(/Italy is likely the cause/)).toBeDefined();
    expect(within(evidence()).getByText('Evidence · 1 source')).toBeDefined();
  });

  it('replaces an abstained answer and hands the question back for editing', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'I have no data for next year.' });
    await stream.send({ type: 'done', kind: 'abstain', citations: [], confidence: 'low' });

    expect(answerCard().dataset.kind).toBe('abstain');
    expect(within(answerCard()).getByText("Can't answer this from the data")).toBeDefined();
    expect(within(answerCard()).getByText('Low confidence')).toBeDefined();
    expect(within(answerCard()).queryByRole('region')).toBeNull();

    fireEvent.click(within(answerCard()).getByRole('button', { name: 'Edit question' }));

    const input = screen.getByLabelText<HTMLInputElement>('Ask about the data');
    expect(input.value).toBe(QUESTION);
    expect(document.activeElement).toBe(input);
  });

  it('shows the error message with a Retry that re-sends the same question', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'error', message: 'The model service timed out.' });

    expect(answerCard().dataset.kind).toBe('error');
    const alert = within(answerCard()).getByRole('alert');
    expect(within(alert).getByText('The model service timed out.')).toBeDefined();
    expect(within(alert).queryByText('The text above is unfinished.')).toBeNull();

    fireEvent.click(within(alert).getByRole('button', { name: 'Retry' }));

    const body = JSON.stringify({ question: QUESTION, scope: PORTFOLIO_SCOPE });
    expect(stream.requests).toEqual([body, body]);
    expect(within(answerCard()).queryByRole('alert')).toBeNull();
  });

  it('treats a stream that closes before done as an error and keeps the partial text', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Germany fell ' });
    await stream.close();

    const alert = within(answerCard()).getByRole('alert');
    expect(answerCard().dataset.kind).toBe('error');
    expect(within(alert).getByText(ENDED_EARLY_MESSAGE)).toBeDefined();
    expect(within(alert).getByText('The text above is unfinished.')).toBeDefined();
    expect(within(answerCard()).getByText(/^Germany fell$/)).toBeDefined();
    expect(within(alert).getByRole('button', { name: 'Retry' })).toBeDefined();
  });

  it('keeps the partial text and offers Retry when the connection drops mid-answer', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Germany fell ' });
    await stream.drop();

    const alert = await within(answerCard()).findByRole('alert');
    expect(within(alert).getByText(REQUEST_FAILED_MESSAGE)).toBeDefined();
    expect(within(alert).getByText('The text above is unfinished.')).toBeDefined();
    expect(within(answerCard()).getByText(/^Germany fell$/)).toBeDefined();
    expect(within(alert).getByRole('button', { name: 'Retry' })).toBeDefined();
  });

  it('sends the scope on screen with the question and states it under the question', () => {
    setQuery('market=de&period=2026-03');
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    expect(stream.requests).toEqual([JSON.stringify({ question: QUESTION, scope: GERMANY_MARCH })]);
    expect(screen.getByText('Asked about Germany · Mar 2026')).toBeDefined();
    expect(screen.queryByText(/Dashboard now shows/)).toBeNull();
  });

  it('keeps the answer and its scope when the dashboard moves mid-stream', async () => {
    setQuery('market=de&period=2026-03');
    const stream = fakeStream();
    const { rerender } = render(<AssistantRail />);
    askQuestion();
    await stream.send({ type: 'token', value: 'Germany dipped ' });

    setQuery('region=apac');
    rerender(<AssistantRail />);
    await stream.send({ type: 'token', value: 'in March.' });

    expect(screen.getByText('Reading: APAC · May 2026')).toBeDefined();
    expect(screen.getByText('Asked about Germany · Mar 2026')).toBeDefined();
    expect(screen.getByText(/Dashboard now shows APAC · May 2026/)).toBeDefined();
    expect(within(answerCard()).getByText(/^Germany dipped in March\.$/)).toBeDefined();
    expect(answerCard().getAttribute('aria-busy')).toBe('true');
    expect(stream.requests).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Back to Germany · Mar 2026' }));
    expect(navigation.push).toHaveBeenCalledWith('/?market=de&period=2026-03', { scroll: false });
  });

  it('moves the dashboard when an inline citation is clicked', async () => {
    const stream = fakeStream();
    render(<AssistantRail />);
    askQuestion();

    await stream.send({ type: 'token', value: 'Germany dipped in March.' });
    await stream.send({
      type: 'done',
      kind: 'normal',
      citations: [{ marketId: 'de', period: '2026-03' }],
      confidence: 'high',
    });
    fireEvent.click(within(answerCard()).getByRole('button', { name: 'Source: DE · Mar 2026' }));

    expect(navigation.push).toHaveBeenCalledWith('/?market=de&period=2026-03', { scroll: false });
  });
});
