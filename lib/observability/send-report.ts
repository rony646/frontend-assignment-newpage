import type { ClientErrorReport, VitalsReport } from '@/lib/schemas/observability';

export const VITALS_ENDPOINT = '/api/vitals';
export const ERRORS_ENDPOINT = '/api/errors';

function send(endpoint: string, report: object): void {
  const body = JSON.stringify(report);
  const sent =
    typeof navigator.sendBeacon === 'function' &&
    navigator.sendBeacon(endpoint, new Blob([body], { type: 'application/json' }));
  if (sent) return;
  void fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => undefined);
}

export function sendVitals(report: VitalsReport): void {
  send(VITALS_ENDPOINT, report);
}

export function reportClientError(component: string, error: Error & { digest?: string }): void {
  const report: ClientErrorReport = {
    component,
    message: error.message || error.name,
    path: window.location.pathname,
    ...(error.digest ? { digest: error.digest } : {}),
  };
  send(ERRORS_ENDPOINT, report);
}
