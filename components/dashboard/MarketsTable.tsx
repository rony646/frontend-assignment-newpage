'use client';

import { StatusBadge } from '@/components/ui/StatusBadge';
import { sortMarketRows, type MarketRow } from '@/lib/data/markets-table';
import { formatCompactCurrency, formatPercent, formatSignedPercent } from '@/lib/format/number';
import { formatPeriod } from '@/lib/format/period';
import { useStatusOf } from '@/lib/thresholds/use-thresholds';
import { useUrlState } from '@/lib/url/use-url-state';
import type { SortDirection, SortKey } from '@/lib/url/url-state';

const HEADING_ID = 'markets-table-heading';

type Column = {
  key: SortKey;
  label: string;
  numeric: boolean;
};

const COLUMNS: readonly Column[] = [
  { key: 'market', label: 'Market', numeric: false },
  { key: 'revenue', label: 'Revenue', numeric: true },
  { key: 'target', label: 'Target', numeric: true },
  { key: 'attainment', label: 'Attainment', numeric: true },
  { key: 'growth', label: 'Growth', numeric: true },
];

const ARIA_SORT: Record<SortDirection, 'ascending' | 'descending'> = {
  asc: 'ascending',
  desc: 'descending',
};

const DIRECTION_ARROW: Record<SortDirection, string> = {
  asc: '↑',
  desc: '↓',
};

function nextDirection(column: Column, active: boolean, current: SortDirection): SortDirection {
  if (active) {
    return current === 'asc' ? 'desc' : 'asc';
  }
  return column.numeric ? 'desc' : 'asc';
}

type MarketsTableProps = {
  rows: readonly MarketRow[];
  currency: string;
  statusPeriod: string;
};

export function MarketsTable({ rows, currency, statusPeriod }: MarketsTableProps) {
  const url = useUrlState();
  const statusOf = useStatusOf();
  const sorted = sortMarketRows(rows, url.sortKey, url.sortDirection);

  return (
    <section
      aria-labelledby={HEADING_ID}
      className="rounded-card border border-line bg-card px-4.5 py-4 shadow-card"
    >
      <h2 id={HEADING_ID} className="mb-3 text-section">
        All markets
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-body">
          <thead>
            <tr>
              {COLUMNS.map((column) => {
                const active = column.key === url.sortKey;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={active ? ARIA_SORT[url.sortDirection] : undefined}
                    className={`border-b border-line px-2 py-1.5 text-label font-medium whitespace-nowrap text-muted ${column.numeric ? 'text-right' : 'text-left'}`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        url.setSort(column.key, nextDirection(column, active, url.sortDirection))
                      }
                      className="cursor-pointer rounded-small hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {column.label}
                      <span aria-hidden className="ml-1 inline-block w-2">
                        {active ? DIRECTION_ARROW[url.sortDirection] : ''}
                      </span>
                    </button>
                  </th>
                );
              })}
              <th
                scope="col"
                className="border-b border-line px-2 py-1.5 text-left text-label font-medium text-muted"
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {sorted.map((row) => (
              <tr
                key={row.marketId}
                aria-current={row.marketId === url.marketId ? 'true' : undefined}
                className="border-b border-line-soft last:border-b-0 aria-[current=true]:bg-accent/5"
              >
                <th scope="row" className="px-2 py-1.5 text-left font-normal whitespace-nowrap">
                  {row.name}
                </th>
                <td className="px-2 py-1.5 text-right">
                  {formatCompactCurrency(row.revenue, currency)}
                </td>
                <td className="px-2 py-1.5 text-right">
                  {formatCompactCurrency(row.target, currency)}
                </td>
                <td className="px-2 py-1.5 text-right">{formatPercent(row.attainmentPct)}</td>
                <td
                  className={`px-2 py-1.5 text-right ${row.growthPct < 0 ? 'text-off-track' : 'text-ink'}`}
                >
                  {formatSignedPercent(row.growthPct)}
                </td>
                <td className="px-2 py-1.5 whitespace-nowrap">
                  <StatusBadge status={statusOf(row.statusKpi)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-caption text-faint">
        Status is the latest reported, {formatPeriod(statusPeriod)}.
      </p>
    </section>
  );
}
