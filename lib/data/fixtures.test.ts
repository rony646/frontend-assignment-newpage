import { describe, expect, it } from 'vitest';

import { fixturesFile, pickFixture, toStreamEvents } from './fixtures';

function fixtureById(id: string) {
  const fixture = fixturesFile.fixtures.find((candidate) => candidate.id === id);
  if (!fixture) throw new Error(`Missing fixture ${id}`);
  return fixture;
}

describe('pickFixture', () => {
  it('matches a keyword regardless of case', () => {
    expect(pickFixture('What happened in GERMANY in March?').id).toBe('germany-dip');
  });

  it('takes the first fixture in array order when several match', () => {
    expect(pickFixture('Which markets in Germany are at risk?').id).toBe('at-risk');
  });

  it('falls back to the default fixture', () => {
    expect(pickFixture('Tell me a joke').id).toBe(fixturesFile.default.id);
  });
});

describe('toStreamEvents', () => {
  it('emits one error event and no tokens for the error fixture', () => {
    const fixture = fixtureById('error');

    expect(toStreamEvents(fixture)).toEqual([{ type: 'error', message: fixture.error }]);
  });

  it('rebuilds the answer text exactly from its tokens', () => {
    const fixture = fixtureById('summary-long');
    const text = toStreamEvents(fixture)
      .map((event) => (event.type === 'token' ? event.value : ''))
      .join('');

    expect(text).toBe(fixture.answer.text);
  });

  it('ends with a done event carrying the citations and confidence', () => {
    const fixture = fixtureById('germany-dip');

    expect(toStreamEvents(fixture).at(-1)).toEqual({
      type: 'done',
      kind: fixture.kind,
      citations: fixture.answer.citations,
      confidence: fixture.answer.confidence,
    });
  });
});
