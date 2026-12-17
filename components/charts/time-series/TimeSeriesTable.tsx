import type { MonthlyDrop, TimeSeriesPoint } from '@/lib/data/time-series';
import type { Anomaly } from '@/lib/schemas/dataset';
import { formatCompactCurrency, formatSignedPercent } from '@/lib/format/number';
import { formatPeriod } from '@/lib/format/period';

import { SERIES } from './series';

type TimeSeriesTableProps = {
  id: string;
  points: readonly TimeSeriesPoint[];
  drop: MonthlyDrop | null;
  anomalies: readonly Anomaly[];
  currency: string;
  caption: string;
};

const CELL = 'px-2 py-1.5 text-right tabular-nums';

export function TimeSeriesTable({
  id,
  points,
  drop,
  anomalies,
  currency,
  caption,
}: TimeSeriesTableProps) {
  const noteByPeriod = new Map(anomalies.map((anomaly) => [anomaly.period, anomaly.note]));
  const money = (value: number) => formatCompactCurrency(value, currency);
  return (
    <div id={id} className="max-h-72 overflow-y-auto">
      <table className="w-full border-collapse text-body">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-card text-label text-muted">
          <tr className="border-b border-line">
            <th scope="col" className="px-2 py-1.5 text-left font-normal">
              Month
            </th>
            {SERIES.map((series) => (
              <th key={series.key} scope="col" className={`${CELL} font-normal`}>
                {series.label}
              </th>
            ))}
            <th scope="col" className={`${CELL} font-normal`}>
              Gap to forecast
            </th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.period} className="border-b border-line-soft">
              <th scope="row" className="px-2 py-1.5 text-left font-normal whitespace-nowrap">
                {formatPeriod(point.period)}
                {drop?.period === point.period ? (
                  <span className="ml-2 text-caption text-off-track">
                    ▼ Largest drop {formatSignedPercent(drop.changePct)}
                  </span>
                ) : null}
                {noteByPeriod.has(point.period) ? (
                  <span className="ml-2 text-caption whitespace-normal text-off-track">
                    ▼ {noteByPeriod.get(point.period)}
                  </span>
                ) : null}
              </th>
              {SERIES.map((series) => (
                <td key={series.key} className={CELL}>
                  {money(point[series.key])}
                </td>
              ))}
              <td className={`${CELL} ${point.gap < 0 ? 'text-off-track' : ''}`}>
                {formatSignedPercent(point.gapPct)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
