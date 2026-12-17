const EVENT_SEPARATOR = '\n\n';
const LINE_SEPARATOR = '\n';
const CARRIAGE_RETURN_PATTERN = /\r\n?/g;
const DATA_FIELD = 'data:';
const OPTIONAL_SPACE = ' ';

export type SseParser = {
  push: (chunk: string) => string[];
};

function dataOf(block: string): string | null {
  const dataLines = block
    .split(LINE_SEPARATOR)
    .filter((line) => line.startsWith(DATA_FIELD))
    .map((line) => {
      const value = line.slice(DATA_FIELD.length);
      return value.startsWith(OPTIONAL_SPACE) ? value.slice(OPTIONAL_SPACE.length) : value;
    });
  return dataLines.length > 0 ? dataLines.join(LINE_SEPARATOR) : null;
}

export function createSseParser(): SseParser {
  let buffer = '';

  return {
    push(chunk) {
      buffer += chunk.replace(CARRIAGE_RETURN_PATTERN, LINE_SEPARATOR);
      const blocks = buffer.split(EVENT_SEPARATOR);
      buffer = blocks.pop() ?? '';
      return blocks.map(dataOf).filter((data) => data !== null);
    },
  };
}
