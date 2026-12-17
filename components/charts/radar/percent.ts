import { formatPercent } from '@/lib/format/number';

export function percentOrBlank(value: unknown): string {
  return typeof value === 'number' ? formatPercent(value) : '';
}
