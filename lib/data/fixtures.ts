import rawFixtures from '@/data/fixtures.json';
import { fixturesFileSchema, type DefaultFixture, type Fixture } from '@/lib/schemas/fixtures';
import type { StreamEvent } from '@/lib/schemas/stream';

const TOKEN_PATTERN = /\S+\s*/g;
const FALLBACK_ERROR_MESSAGE = 'Something went wrong.';

export const fixturesFile = fixturesFileSchema.parse(rawFixtures);

export function pickFixture(question: string): DefaultFixture | Fixture {
  const normalised = question.toLowerCase();
  const match = fixturesFile.fixtures.find((fixture) =>
    fixture.keywords.some((keyword) => normalised.includes(keyword.toLowerCase())),
  );
  return match ?? fixturesFile.default;
}

function errorMessageOf(fixture: DefaultFixture | Fixture): string {
  return ('error' in fixture && fixture.error) || FALLBACK_ERROR_MESSAGE;
}

export function toStreamEvents(fixture: DefaultFixture | Fixture): StreamEvent[] {
  if (fixture.kind === 'error') {
    return [{ type: 'error', message: errorMessageOf(fixture) }];
  }

  const tokens = fixture.answer.text.match(TOKEN_PATTERN) ?? [];
  return [
    ...tokens.map((value): StreamEvent => ({ type: 'token', value })),
    {
      type: 'done',
      kind: fixture.kind,
      citations: fixture.answer.citations,
      confidence: fixture.answer.confidence,
    },
  ];
}
