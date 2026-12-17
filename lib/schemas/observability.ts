import { z } from 'zod';

import { answerKindSchema } from './stream';

const MAX_TEXT_LENGTH = 2000;

const durationSchema = z.number().nonnegative();
const boundedTextSchema = z.string().min(1).max(MAX_TEXT_LENGTH);

export const webVitalNameSchema = z.enum(['LCP', 'INP', 'CLS', 'TTFB']);

export const webVitalReportSchema = z.object({
  type: z.literal('web-vital'),
  name: webVitalNameSchema,
  value: z.number().nonnegative(),
  rating: z.enum(['good', 'needs-improvement', 'poor']),
  id: boundedTextSchema,
  path: boundedTextSchema,
});

export const streamOutcomeSchema = z.enum(['done', 'stopped', 'error']);

export const streamMetricsReportSchema = z.object({
  type: z.literal('stream'),
  outcome: streamOutcomeSchema,
  kind: answerKindSchema.nullable(),
  timeToFirstTokenMs: durationSchema.nullable(),
  durationMs: durationSchema,
  tokenCount: z.number().int().nonnegative(),
});

export const vitalsReportSchema = z.discriminatedUnion('type', [
  webVitalReportSchema,
  streamMetricsReportSchema,
]);

export const clientErrorReportSchema = z.object({
  component: boundedTextSchema,
  message: boundedTextSchema,
  path: boundedTextSchema,
  digest: boundedTextSchema.optional(),
});

export type WebVitalName = z.infer<typeof webVitalNameSchema>;
export type WebVitalReport = z.infer<typeof webVitalReportSchema>;
export type StreamOutcome = z.infer<typeof streamOutcomeSchema>;
export type StreamMetricsReport = z.infer<typeof streamMetricsReportSchema>;
export type VitalsReport = z.infer<typeof vitalsReportSchema>;
export type ClientErrorReport = z.infer<typeof clientErrorReportSchema>;
