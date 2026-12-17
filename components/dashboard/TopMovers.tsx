'use client';

import { useId } from 'react';

import { FOCUS_RING } from '@/components/ui/focus';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { MarketRow } from '@/lib/data/markets-table';
import type { TopMovers as TopMoversData } from '@/lib/data/top-movers';
import { formatSignedPercent } from '@/lib/format/number';
import { formatPeriod } from '@/lib/format/period';
import { useStatusOf } from '@/lib/thresholds/use-thresholds';
import { useUrlState } from '@/lib/url/use-url-state';

type MoverListProps = {
  title: string;
  rows: readonly MarketRow[];
  emptyText: string;
};

function MoverList({ title, rows, emptyText }: MoverListProps) {
  const headingId = useId();
  const url = useUrlState();
  const statusOf = useStatusOf();

  return (
    <div className="flex flex-col gap-1.5">
      <h3 id={headingId} className="text-label text-muted">
        {title}
      </h3>
      {rows.length === 0 ? (
        <p className="text-caption text-faint">{emptyText}</p>
      ) : (
        <ol aria-labelledby={headingId} className="flex flex-col">
          {rows.map((row) => (
            <li key={row.marketId}>
              <button
                type="button"
                aria-current={row.marketId === url.marketId ? 'true' : undefined}
                onClick={() => url.selectMarket(row.marketId)}
                className={`flex w-full items-center justify-between gap-3 rounded-small px-2 py-1.5 text-left text-body hover:bg-accent/5 aria-[current=true]:bg-accent/5 ${FOCUS_RING}`}
              >
                <span className="truncate">{row.name}</span>
                <span className="flex items-center gap-3 tabular-nums">
                  <span className={row.growthPct < 0 ? 'text-off-track' : 'text-ink'}>
                    {formatSignedPercent(row.growthPct)}
                  </span>
                  <StatusBadge status={statusOf(row.statusKpi)} />
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

type TopMoversProps = {
  movers: TopMoversData;
  period: string;
};

export function TopMovers({ movers, period }: TopMoversProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-card border border-line bg-card px-4.5 py-4 shadow-card"
    >
      <h2 id={headingId} className="text-section">
        Top movers, growth vs prior year, {formatPeriod(period)}
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <MoverList
          title="Strongest growth"
          rows={movers.rising}
          emptyText="No market in this scope."
        />
        <MoverList
          title="Weakest growth"
          rows={movers.falling}
          emptyText="Every market in this scope is listed above."
        />
      </div>
    </section>
  );
}
