import { describe, expect, it } from 'vitest';

import { pickFixture } from './fixtures';
import { SUGGESTED_QUESTIONS } from './suggested-questions';

describe('SUGGESTED_QUESTIONS', () => {
  it.each(SUGGESTED_QUESTIONS)('"$question" reaches the $fixtureId fixture', (suggestion) => {
    expect(pickFixture(suggestion.question).id).toBe(suggestion.fixtureId);
  });
});
