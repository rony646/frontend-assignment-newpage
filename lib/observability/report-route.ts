import type { z } from 'zod';

import { logEvent, type LogChannel } from './log-event';

const ACCEPTED_STATUS = 204;
const BAD_REQUEST_STATUS = 400;

export function reportRoute(channel: LogChannel, schema: z.ZodType<object>) {
  return async function POST(request: Request): Promise<Response> {
    const body: unknown = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: 'Invalid report.' }, { status: BAD_REQUEST_STATUS });
    }
    logEvent(channel, parsed.data);
    return new Response(null, { status: ACCEPTED_STATUS });
  };
}
