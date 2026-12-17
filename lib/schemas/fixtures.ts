import { z } from 'zod';

import { answerKindSchema, citationSchema, confidenceSchema } from './stream';

export const answerSchema = z.object({
  text: z.string(),
  citations: z.array(citationSchema),
  confidence: confidenceSchema,
});

export const defaultFixtureSchema = z.object({
  id: z.string().min(1),
  kind: answerKindSchema,
  answer: answerSchema,
});

export const fixtureSchema = defaultFixtureSchema.extend({
  keywords: z.array(z.string().min(1)),
  error: z.string().optional(),
});

export const fixturesFileSchema = z.object({
  note: z.string().optional(),
  default: defaultFixtureSchema,
  fixtures: z.array(fixtureSchema),
});

export type Answer = z.infer<typeof answerSchema>;
export type DefaultFixture = z.infer<typeof defaultFixtureSchema>;
export type Fixture = z.infer<typeof fixtureSchema>;
export type FixturesFile = z.infer<typeof fixturesFileSchema>;
