import { FOCUS_RING } from '@/components/ui/focus';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { MarketMapRow } from '@/lib/data/map';
import { formatCompactCurrency, formatPercent, formatSignedPercent } from '@/lib/format/number';
import { useStatusOf } from '@/lib/thresholds/use-thresholds';

type MarketAttainmentTableProps = {
  rows: readonly MarketMapRow[];
  caption: string;
  currency: string;
  selectedMarketId: string | null;
  onSelect: (marketId: string) => void;
};

const HEADER_CELL = 'py-1.5 pr-3 text-left text-label font-normal text-muted';
const NUMBER_HEADER_CELL = 'py-1.5 pr-3 text-right text-label font-normal text-muted';
const CELL = 'py-1.5 pr-3';
const NUMBER_CELL = 'py-1.5 pr-3 text-right tabular-nums';

export function MarketAttainmentTable({
  rows,
  caption,
  currency,
  selectedMarketId,
  onSelect,
}: MarketAttainmentTableProps) {
  const statusOf = useStatusOf();
  return (
    <table className="w-full border-collapse text-body">
      <caption className="pb-2 text-left text-label text-muted">{caption}</caption>
      <thead>
        <tr className="border-b border-line">
          <th scope="col" className={HEADER_CELL}>
            Market
          </th>
          <th scope="col" className={HEADER_CELL}>
            Region
          </th>
          <th scope="col" className={NUMBER_HEADER_CELL}>
            Revenue
          </th>
          <th scope="col" className={NUMBER_HEADER_CELL}>
            Growth
          </th>
          <th scope="col" className={NUMBER_HEADER_CELL}>
            Attainment
          </th>
          <th scope="col" className={HEADER_CELL}>
            Status
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const selected = row.id === selectedMarketId;
          return (
            <tr key={row.id} className="border-b border-line-soft">
              <th scope="row" className={`${CELL} text-left font-normal`}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(row.id)}
                  className={`rounded-small hover:underline ${selected ? 'font-semibold text-accent' : ''} ${FOCUS_RING}`}
                >
                  {row.name}
                </button>
              </th>
              <td className={`${CELL} text-muted`}>{row.regionName}</td>
              <td className={NUMBER_CELL}>{formatCompactCurrency(row.revenue, currency)}</td>
              <td className={`${NUMBER_CELL} ${row.growthPct < 0 ? 'text-off-track' : ''}`}>
                {formatSignedPercent(row.growthPct)}
              </td>
              <td className={NUMBER_CELL}>{formatPercent(row.attainmentPct)}</td>
              <td className={CELL}>
                <StatusBadge status={statusOf(row.statusKpi)} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
