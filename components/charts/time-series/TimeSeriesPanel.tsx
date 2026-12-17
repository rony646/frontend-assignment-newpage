'use client';

import dynamic from 'next/dynamic';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ChartPlaceholder } from '@/components/ui/ChartPlaceholder';
import type { MonthlyDrop, TimeSeriesPoint } from '@/lib/data/time-series';
import type { Anomaly } from '@/lib/schemas/dataset';
import { formatCompactCurrency, formatSignedPercent } from '@/lib/format/number';
import { formatPeriod } from '@/lib/format/period';

import { SeriesLegend } from './SeriesLegend';
import { TIME_SERIES_HEIGHT } from './size';
import { TimeSeriesTable } from './TimeSeriesTable';

const TimeSeriesChart = dynamic(
  () => import('./TimeSeriesChart').then((module) => module.TimeSeriesChart),
  { ssr: false, loading: () => <ChartPlaceholder height={TIME_SERIES_HEIGHT} /> },
);

type TimeSeriesPanelProps = {
  scopeName: string;
  points: readonly TimeSeriesPoint[];
  drop: MonthlyDrop | null;
  anomalies: readonly Anomaly[];
  currency: string;
};

function dropSentence(drop: MonthlyDrop | null): string {
  if (!drop) {
    return 'Revenue did not fall in any month.';
  }
  return `Largest drop: ${formatPeriod(drop.period)}, ${formatSignedPercent(drop.changePct)} from ${formatPeriod(drop.previousPeriod)}.`;
}

function anomalySentence(anomalies: readonly Anomaly[]): string {
  return anomalies
    .map(
      (anomaly) => `Recorded ${anomaly.type} in ${formatPeriod(anomaly.period)}: ${anomaly.note}`,
    )
    .join(' ');
}

function annotationSentence(drop: MonthlyDrop | null, anomalies: readonly Anomaly[]): string {
  return anomalies.length > 0 ? anomalySentence(anomalies) : dropSentence(drop);
}

function chartSummary(
  scopeName: string,
  points: readonly TimeSeriesPoint[],
  drop: MonthlyDrop | null,
  anomalies: readonly Anomaly[],
  currency: string,
): string {
  const first = points.at(0);
  const last = points.at(-1);
  if (!first || !last) {
    return `No revenue to show for ${scopeName}.`;
  }
  const money = (value: number) => formatCompactCurrency(value, currency);
  return `Monthly revenue for ${scopeName}, ${formatPeriod(first.period)} to ${formatPeriod(last.period)}, with forecast and prior year. ${formatPeriod(last.period)}: actual ${money(last.actual)} against forecast ${money(last.forecast)}. ${annotationSentence(drop, anomalies)}`;
}

export function TimeSeriesPanel({
  scopeName,
  points,
  drop,
  anomalies,
  currency,
}: TimeSeriesPanelProps) {
  const headingId = useId();
  const summaryId = useId();
  const tableId = useId();
  const [showTable, setShowTable] = useState(false);
  const title = `${scopeName} over time`;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-card border border-line bg-card px-4.5 py-4 shadow-card"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="text-section">
          {title}
        </h2>
        <Button
          aria-expanded={showTable}
          aria-controls={tableId}
          onClick={() => setShowTable((shown) => !shown)}
          className="py-1 text-label font-normal"
        >
          {showTable ? 'Hide table' : 'View as table'}
        </Button>
      </header>
      <p id={summaryId} className="sr-only">
        {chartSummary(scopeName, points, drop, anomalies, currency)}
      </p>
      <TimeSeriesChart
        points={points}
        drop={drop}
        anomalies={anomalies}
        currency={currency}
        labelledBy={headingId}
        describedBy={summaryId}
      />
      <SeriesLegend />
      {showTable ? (
        <TimeSeriesTable
          id={tableId}
          points={points}
          drop={drop}
          anomalies={anomalies}
          currency={currency}
          caption={`Monthly revenue, forecast and prior year, ${scopeName}`}
        />
      ) : null}
    </section>
  );
}
