import { describe, expect, it } from 'vitest';

import { streamEventSchema } from './stream';

describe('streamEventSchema', () => {
  it('parses a token event', () => {
    expect(streamEventSchema.safeParse({ type: 'token', value: 'Three ' }).success).toBe(true);
  });

  it('parses a done event with citations', () => {
    const event = {
      type: 'done',
      kind: 'normal',
      citations: [{ marketId: 'de', period: '2026-03', label: 'Germany, March dip' }, {}],
      confidence: 'high',
    };

    expect(streamEventSchema.safeParse(event).success).toBe(true);
  });

  it('parses an error event', () => {
    expect(streamEventSchema.safeParse({ type: 'error', message: 'Down' }).success).toBe(true);
  });

  it('rejects an unknown event type', () => {
    expect(streamEventSchema.safeParse({ type: 'ping' }).success).toBe(false);
  });

  it('rejects a done event with an unknown confidence', () => {
    const event = { type: 'done', kind: 'normal', citations: [], confidence: 'certain' };

    expect(streamEventSchema.safeParse(event).success).toBe(false);
  });
});
