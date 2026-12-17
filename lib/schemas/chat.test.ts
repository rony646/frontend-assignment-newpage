import { describe, expect, it } from 'vitest';

import { chatRequestSchema } from './chat';

const SCOPE = { regionId: 'eu', marketId: 'de', productId: null, period: '2026-03' };

describe('chatRequestSchema', () => {
  it('accepts a question with its scope and trims the question', () => {
    expect(chatRequestSchema.parse({ question: '  Which markets?  ', scope: SCOPE })).toEqual({
      question: 'Which markets?',
      scope: SCOPE,
    });
  });

  it.each([
    {},
    { question: '', scope: SCOPE },
    { question: '   ', scope: SCOPE },
    { question: 42, scope: SCOPE },
    { question: 'Which markets?' },
    { question: 'Which markets?', scope: { ...SCOPE, period: 'March' } },
    { question: 'Which markets?', scope: { ...SCOPE, marketId: '' } },
    null,
  ])('rejects %j', (body) => {
    expect(chatRequestSchema.safeParse(body).success).toBe(false);
  });
});
