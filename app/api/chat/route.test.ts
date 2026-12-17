import { describe, expect, it } from 'vitest';

import { streamEventSchema } from '@/lib/schemas/stream';
import { POST } from './route';

const BAD_REQUEST_STATUS = 400;
const EVENT_SEPARATOR = '\n\n';
const DATA_PREFIX = 'data: ';
const SCOPE = { regionId: 'eu', marketId: 'de', productId: null, period: '2026-03' };

function ask(question: string): string {
  return JSON.stringify({ question, scope: SCOPE });
}

function chatRequest(body: string): Request {
  return new Request('http://localhost/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
}

function parseEvents(payload: string) {
  return payload
    .split(EVENT_SEPARATOR)
    .filter(Boolean)
    .map((chunk) => streamEventSchema.parse(JSON.parse(chunk.slice(DATA_PREFIX.length))));
}

describe('POST /api/chat', () => {
  it.each([
    '{}',
    '{"question":""}',
    'not json',
    JSON.stringify({ question: 'Why did Germany dip?' }),
    JSON.stringify({ question: 'Why did Germany dip?', scope: { ...SCOPE, period: 'soon' } }),
  ])('returns 400 for %s', async (body) => {
    const response = await POST(chatRequest(body));

    expect(response.status).toBe(BAD_REQUEST_STATUS);
  });

  it('streams the error fixture as a single error event', async () => {
    const response = await POST(chatRequest(ask('force error')));

    expect(response.headers.get('Content-Type')).toBe('text/event-stream');
    expect(response.headers.get('Cache-Control')).toBe('no-cache, no-transform');
    const events = parseEvents(await response.text());
    expect(events).toHaveLength(1);
    expect(events[0]?.type).toBe('error');
  });

  it('streams tokens and ends with a done event', async () => {
    const response = await POST(chatRequest(ask('Why did Germany dip?')));

    const events = parseEvents(await response.text());
    expect(events.at(-1)?.type).toBe('done');
    expect(events.slice(0, -1).every((event) => event.type === 'token')).toBe(true);
  });
});
