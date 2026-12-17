import { logEvent } from './log-event';

export type ServerErrorContext = {
  path: string;
  source: string;
};

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function logServerError(error: unknown, context: ServerErrorContext): void {
  logEvent('server-error', { ...context, message: errorMessage(error) });
}
