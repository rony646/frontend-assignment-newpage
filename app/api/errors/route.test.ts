import { afterEach, describe, expect, it, vi } from 'vitest';

import { POST } from './route';

const ACCEPTED_STATUS = 204;
const BAD_REQUEST_STATUS = 400;

const CLIENT_ERROR = {
  component: 'Radar',
  message: 'Cannot read properties of undefined',
  path: '/',
};

function errorRequest(body: string): Request {
  return new Request('http://localhost/api/errors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
}

describe('POST /api/errors', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('accepts a client error and logs it with the component name', async () => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => undefined);

    const response = await POST(errorRequest(JSON.stringify(CLIENT_ERROR)));

    expect(response.status).toBe(ACCEPTED_STATUS);
    expect(JSON.parse(String(log.mock.calls[0]?.[0]))).toMatchObject({
      channel: 'client-error',
      ...CLIENT_ERROR,
    });
  });

  it.each([
    'not json',
    '{}',
    JSON.stringify({ ...CLIENT_ERROR, component: '' }),
    JSON.stringify({ message: 'no component', path: '/' }),
  ])('rejects %s without logging', async (body) => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => undefined);

    const response = await POST(errorRequest(body));

    expect(response.status).toBe(BAD_REQUEST_STATUS);
    expect(log).not.toHaveBeenCalled();
  });
});
