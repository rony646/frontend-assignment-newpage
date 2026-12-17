import { thresholdsSchema } from '@/lib/schemas/thresholds';
import { FAILING_AT_RISK_PCT } from '@/lib/thresholds/save-thresholds';

export const runtime = 'nodejs';

const SAVE_DELAY_MS = 600;
const BAD_REQUEST_STATUS = 400;
const SERVER_ERROR_STATUS = 500;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: Request): Promise<Response> {
  const body: unknown = await request.json().catch(() => null);
  const parsed = thresholdsSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: 'Invalid thresholds.' }, { status: BAD_REQUEST_STATUS });
  }
  await wait(SAVE_DELAY_MS);
  if (parsed.data.atRiskPct === FAILING_AT_RISK_PCT) {
    return Response.json({ error: 'The save failed.' }, { status: SERVER_ERROR_STATUS });
  }
  return Response.json(parsed.data);
}
