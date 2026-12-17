import { afterEach, describe, expect, it, vi } from 'vitest';

import { POST } from './route';

const ACCEPTED_STATUS = 204;
const BAD_REQUEST_STATUS = 400;

const WEB_VITAL = {
  type: 'web-vital',
  name: 'LCP',
  value: 1820.5,
  rating: 'good',
  id: 'v5-1',
  path: '/',
};

const STREAM_SUMMARY = {
  type: 'stream',
  outcome: 'stopped',
  kind: null,
  timeToFirstTokenMs: 140,
  durationMs: 900,
  tokenCount: 12,
};

function vitalsRequest(body: string): Request {
  return new Request('http://localhost/api/vitals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
}

function loggedLines(calls: unknown[][]): unknown[] {
  return calls.map(([line]) => JSON.parse(String(line)));
}

describe('POST /api/vitals', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['a web vital', WEB_VITAL],
    ['a stream summary', STREAM_SUMMARY],
  ])('accepts %s and logs one structured line', async (_label, report) => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => undefined);

    const response = await POST(vitalsRequest(JSON.stringify(report)));

    expect(response.status).toBe(ACCEPTED_STATUS);
    expect(loggedLines(log.mock.calls)).toEqual([
      expect.objectContaining({ channel: 'vitals', ...report }),
    ]);
  });

  it.each([
    'not json',
    '{}',
    JSON.stringify({ ...WEB_VITAL, name: 'FID' }),
    JSON.stringify({ ...WEB_VITAL, value: -1 }),
    JSON.stringify({ ...STREAM_SUMMARY, outcome: 'paused' }),
  ])('rejects %s without logging', async (body) => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => undefined);

    const response = await POST(vitalsRequest(body));

    expect(response.status).toBe(BAD_REQUEST_STATUS);
    expect(log).not.toHaveBeenCalled();
  });
});
