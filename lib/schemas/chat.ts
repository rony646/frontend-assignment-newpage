import { z } from 'zod';

import { periodSchema } from './dataset';

const idSchema = z.string().min(1).nullable();

export const chatScopeSchema = z.object({
  regionId: idSchema,
  marketId: idSchema,
  productId: idSchema,
  period: periodSchema,
});

export const chatRequestSchema = z.object({
  question: z.string().trim().min(1),
  scope: chatScopeSchema,
});

export type ChatScope = z.infer<typeof chatScopeSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;
