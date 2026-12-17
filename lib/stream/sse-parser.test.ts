import { describe, expect, it } from 'vitest';

import { createSseParser } from './sse-parser';

describe('createSseParser', () => {
  it('holds back an event split across two chunks until it is complete', () => {
    const parser = createSseParser();

    expect(parser.push('data: {"type":"tok')).toEqual([]);
    expect(parser.push('en","value":"Hi "}\n')).toEqual([]);
    expect(parser.push('\ndata: {"type"')).toEqual(['{"type":"token","value":"Hi "}']);
    expect(parser.push(':"token","value":"there"}\n\n')).toEqual([
      '{"type":"token","value":"there"}',
    ]);
  });

  it('returns every complete event in a single chunk', () => {
    const parser = createSseParser();

    expect(parser.push('data: a\n\ndata: b\n\ndata: c')).toEqual(['a', 'b']);
  });

  it('accepts CRLF line endings and multi-line data', () => {
    const parser = createSseParser();

    expect(parser.push('data: first\r\ndata: second\r\n\r\n')).toEqual(['first\nsecond']);
  });

  it('ignores comments and blocks without data', () => {
    const parser = createSseParser();

    expect(parser.push(': keep-alive\n\nevent: ping\n\ndata:x\n\n')).toEqual(['x']);
  });
});
