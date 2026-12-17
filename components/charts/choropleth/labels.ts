import type { MarketMapRow } from '@/lib/data/map';
import { formatPercent } from '@/lib/format/number';
import { STATUS_TOKENS } from '@/lib/theme/tokens';

export function marketLabel(row: MarketMapRow): string {
  return `${row.name}: attainment ${formatPercent(row.attainmentPct)}, ${STATUS_TOKENS[row.status].label}`;
}
