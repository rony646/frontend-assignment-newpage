import { pickFixture, toStreamEvents } from '@/lib/data/fixtures';
import { logServerError } from '@/lib/observability/server-error';
import { chatRequestSchema, type ChatRequest } from '@/lib/schemas/chat';
import type { StreamEvent } from '@/lib/schemas/stream';

export const runtime = 'nodejs';

const TOKEN_DELAY_MS = 35;
const BAD_REQUEST_STATUS = 400;
const CHAT_ROUTE = '/api/chat';

const STREAM_FAILED_MESSAGE = 'The answer stream failed on the server.';

const SSE_HEADERS = {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache, no-transform',
  Connection: 'keep-alive',
};

const encoder = new TextEncoder();

function encodeEvent(event: StreamEvent): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify(event)}\n\n`);
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readChatRequest(request: Request): Promise<ChatRequest | null> {
  const body: unknown = await request.json().catch(() => null);
  const parsed = chatRequestSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
}

function streamEvents(events: StreamEvent[]): ReadableStream<Uint8Array> {
  let cancelled = false;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for (const event of events) {
          if (cancelled) return;
          controller.enqueue(encodeEvent(event));
          if (event.type === 'token') await wait(TOKEN_DELAY_MS);
        }
      } catch (error) {
        logServerError(error, { path: CHAT_ROUTE, source: 'stream' });
        if (cancelled) return;
        controller.enqueue(encodeEvent({ type: 'error', message: STREAM_FAILED_MESSAGE }));
      }
      if (!cancelled) controller.close();
    },
    cancel() {
      cancelled = true;
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  const chat = await readChatRequest(request);
  if (chat === null) {
    return Response.json(
      { error: 'Expected a JSON body with a non-empty question and its scope.' },
      {
        status: BAD_REQUEST_STATUS,
      },
    );
  }

  const events = toStreamEvents(pickFixture(chat.question));
  return new Response(streamEvents(events), { headers: SSE_HEADERS });
}
