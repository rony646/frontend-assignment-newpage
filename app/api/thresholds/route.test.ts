import { describe, expect, it } from 'vitest';

import { FAILING_AT_RISK_PCT } from '@/lib/thresholds/save-thresholds';
import { POST } from './route';

const OK_STATUS = 200;
const BAD_REQUEST_STATUS = 400;
const SERVER_ERROR_STATUS = 500;

function saveRequest(body: string): Request {
  return new Request('http://localhost/api/thresholds', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
}

describe('POST /api/thresholds', () => {
  it.each([
    'not json',
    '{}',
    '{"atRiskPct":90,"offTrackPct":95}',
    '{"atRiskPct":101,"offTrackPct":95}',
  ])('returns 400 for %s', async (body) => {
    const response = await POST(saveRequest(body));

    expect(response.status).toBe(BAD_REQUEST_STATUS);
  });

  it('saves valid thresholds', async () => {
    const thresholds = { atRiskPct: 97, offTrackPct: 90 };

    const response = await POST(saveRequest(JSON.stringify(thresholds)));

    expect(response.status).toBe(OK_STATUS);
    expect(await response.json()).toEqual(thresholds);
  });

  it('fails on purpose for the documented at risk value', async () => {
    const body = JSON.stringify({ atRiskPct: FAILING_AT_RISK_PCT, offTrackPct: 90 });

    const response = await POST(saveRequest(body));

    expect(response.status).toBe(SERVER_ERROR_STATUS);
  });
});
