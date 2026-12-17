import { describe, expect, it } from 'vitest';

import { chatRequestSchema } from './chat';

describe('chatRequestSchema', () => {
  it('accepts a question and trims it', () => {
    expect(chatRequestSchema.parse({ question: '  Which markets?  ' })).toEqual({
      question: 'Which markets?',
    });
  });

  it.each([{}, { question: '' }, { question: '   ' }, { question: 42 }, null])(
    'rejects %j',
    (body) => {
      expect(chatRequestSchema.safeParse(body).success).toBe(false);
    },
  );
});
