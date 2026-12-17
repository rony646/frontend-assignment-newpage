import type { ChatRequest } from '@/lib/schemas/chat';
import { streamEventSchema, type StreamEvent } from '@/lib/schemas/stream';

import type { AnswerAction } from './answer-reducer';
import { createSseParser } from './sse-parser';

export const CHAT_ENDPOINT = '/api/chat';
export const MALFORMED_EVENT_MESSAGE = 'The answer stream sent a malformed event.';
export const REQUEST_FAILED_MESSAGE = 'The assistant could not be reached.';
export const ENDED_EARLY_MESSAGE = 'The answer stream ended before it finished.';

type Emit = (action: AnswerAction) => void;

function parseEvent(payload: string): StreamEvent | null {
  try {
    const parsed = streamEventSchema.safeParse(JSON.parse(payload));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function isTerminal(event: StreamEvent): boolean {
  return event.type !== 'token';
}

async function readEvents(body: ReadableStream<Uint8Array>, emit: Emit): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const parser = createSseParser();

  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      emit({ type: 'fail', message: ENDED_EARLY_MESSAGE });
      return;
    }
    for (const payload of parser.push(decoder.decode(value, { stream: true }))) {
      const event = parseEvent(payload);
      if (!event) {
        emit({ type: 'fail', message: MALFORMED_EVENT_MESSAGE });
        await reader.cancel();
        return;
      }
      emit({ type: 'event', event });
      if (isTerminal(event)) {
        await reader.cancel();
        return;
      }
    }
  }
}

export async function readAnswerStream(
  request: ChatRequest,
  signal: AbortSignal,
  onAction: Emit,
): Promise<void> {
  const emit: Emit = (action) => {
    if (!signal.aborted) onAction(action);
  };

  try {
    const response = await fetch(CHAT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify(request),
      signal,
    });
    if (!response.ok || !response.body) {
      emit({ type: 'fail', message: REQUEST_FAILED_MESSAGE });
      return;
    }
    await readEvents(response.body, emit);
  } catch {
    emit({ type: 'fail', message: REQUEST_FAILED_MESSAGE });
  }
}
