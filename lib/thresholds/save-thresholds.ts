import type { Thresholds } from '@/lib/schemas/thresholds';

export const THRESHOLDS_ENDPOINT = '/api/thresholds';

export const FAILING_AT_RISK_PCT = 99;

export async function saveThresholds(thresholds: Thresholds): Promise<boolean> {
  try {
    const response = await fetch(THRESHOLDS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(thresholds),
    });
    return response.ok;
  } catch {
    return false;
  }
}
