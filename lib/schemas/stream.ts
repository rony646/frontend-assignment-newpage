import { z } from 'zod';

import { periodSchema } from './dataset';

export const answerKindSchema = z.enum(['normal', 'low_confidence', 'abstain', 'error']);

export const confidenceSchema = z.enum(['high', 'medium', 'low']);

export const citationSchema = z.object({
  marketId: z.string().min(1).optional(),
  regionId: z.string().min(1).optional(),
  productId: z.string().min(1).optional(),
  period: periodSchema.optional(),
  label: z.string().optional(),
});

export const tokenEventSchema = z.object({
  type: z.literal('token'),
  value: z.string(),
});

export const doneEventSchema = z.object({
  type: z.literal('done'),
  kind: answerKindSchema,
  citations: z.array(citationSchema),
  confidence: confidenceSchema,
});

export const errorEventSchema = z.object({
  type: z.literal('error'),
  message: z.string(),
});

export const streamEventSchema = z.discriminatedUnion('type', [
  tokenEventSchema,
  doneEventSchema,
  errorEventSchema,
]);

export type AnswerKind = z.infer<typeof answerKindSchema>;
export type Confidence = z.infer<typeof confidenceSchema>;
export type Citation = z.infer<typeof citationSchema>;
export type TokenEvent = z.infer<typeof tokenEventSchema>;
export type DoneEvent = z.infer<typeof doneEventSchema>;
export type ErrorEvent = z.infer<typeof errorEventSchema>;
export type StreamEvent = z.infer<typeof streamEventSchema>;
