'use client';

import type { HeatMapGrid, HeatMapRow } from '@/lib/data/heat-map';
import { formatPercent } from '@/lib/format/number';
import { formatMonth, formatPeriod } from '@/lib/format/period';
import { ATTAINMENT_STOPS, attainmentColor } from '@/lib/theme/tokens';
import { useUrlState } from '@/lib/url/use-url-state';

const HEADING_ID = 'heat-map-heading';

type CellProps = {
  row: HeatMapRow;
  period: string;
  attainmentPct: number;
  selected: boolean;
  onPick: () => void;
};

function cellLabel(name: string, period: string, attainmentPct: number): string {
  return `${name}, ${formatPeriod(period)}: ${formatPercent(attainmentPct)} attainment`;
}

function HeatMapCell({ row, period, attainmentPct, selected, onPick }: CellProps) {
  const label = cellLabel(row.name, period, attainmentPct);
  return (
    <td className="p-0.5">
      <button
        type="button"
        title={label}
        aria-pressed={selected}
        onClick={onPick}
        style={{ backgroundColor: attainmentColor(attainmentPct) }}
        className={`block h-5 w-full min-w-6 cursor-pointer rounded-cell outline-offset-1 focus-visible:outline-2 focus-visible:outline-accent ${selected ? 'outline-2 outline-accent' : ''}`}
      >
        <span className="sr-only">{label}</span>
      </button>
    </td>
  );
}

function Legend() {
  return (
    <div className="mt-3 flex items-center gap-2 text-caption text-muted">
      <span>Forecast attainment</span>
      <ol className="flex items-center gap-1" aria-label="Attainment colour scale">
        {ATTAINMENT_STOPS.map((stop) => (
          <li key={stop.percent} className="flex items-center gap-1">
            <span
              aria-hidden
              className="block h-2 w-4 rounded-cell"
              style={{ backgroundColor: stop.color }}
            />
            <span>{stop.percent}%</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

type HeatMapProps = {
  grid: HeatMapGrid;
};

export function HeatMap({ grid }: HeatMapProps) {
  const url = useUrlState();

  return (
    <section
      aria-labelledby={HEADING_ID}
      className="rounded-card border border-line bg-card px-4.5 py-4 shadow-card"
    >
      <h2 id={HEADING_ID} className="mb-3 text-section">
        Attainment by market and month
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <caption className="sr-only">
            Forecast attainment for each market by month. Pick a cell to select that market and
            month.
          </caption>
          <thead>
            <tr>
              <td />
              {grid.periods.map((period) => (
                <th
                  key={period}
                  scope="col"
                  className={`px-0.5 pb-1 text-caption font-normal ${period === url.period ? 'text-accent' : 'text-faint'}`}
                >
                  <abbr title={formatPeriod(period)} className="no-underline">
                    {formatMonth(period)}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.rows.map((row) => (
              <tr key={row.marketId}>
                <th
                  scope="row"
                  className={`pr-2 text-left text-caption font-normal whitespace-nowrap ${row.marketId === url.marketId ? 'text-accent' : 'text-ink'}`}
                >
                  {row.name}
                </th>
                {row.cells.map((cell) => (
                  <HeatMapCell
                    key={cell.period}
                    row={row}
                    period={cell.period}
                    attainmentPct={cell.attainmentPct}
                    selected={row.marketId === url.marketId && cell.period === url.period}
                    onPick={() => url.selectCell(row.marketId, cell.period)}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Legend />
    </section>
  );
}
