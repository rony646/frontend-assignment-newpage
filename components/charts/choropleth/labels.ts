import type { MarketMapRow } from '@/lib/data/map';
import type { Status } from '@/lib/schemas/dataset';
import { formatPercent } from '@/lib/format/number';
import { STATUS_TOKENS } from '@/lib/theme/tokens';

export function marketLabel(row: MarketMapRow, status: Status): string {
  return `${row.name}: attainment ${formatPercent(row.attainmentPct)}, ${STATUS_TOKENS[status].label}`;
}
