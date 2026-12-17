'use client';

import dynamic from 'next/dynamic';
import { useId } from 'react';

import { ChartPlaceholder } from '@/components/ui/ChartPlaceholder';
import type { RadarComparison, RadarSeries } from '@/lib/data/radar';

import { percentOrBlank } from './percent';
import { RADAR_HEIGHT } from './size';

const AttainmentRadar = dynamic(
  () => import('./AttainmentRadar').then((module) => module.AttainmentRadar),
  { ssr: false, loading: () => <ChartPlaceholder height={RADAR_HEIGHT} /> },
);

type RadarPanelProps = {
  comparison: RadarComparison;
  periodLabel: string;
};

function heading(series: readonly RadarSeries[]): string {
  return series.map((entry) => entry.label).join(' vs ');
}

function omittedNote(omitted: number, shown: string | undefined): string | null {
  if (omitted === 0 || !shown) {
    return null;
  }
  const markets = omitted === 1 ? 'market' : 'markets';
  return `The radar compares one market at a time. Showing ${shown}; ${omitted} more selected ${markets} left out.`;
}

export function RadarPanel({ comparison, periodLabel }: RadarPanelProps) {
  const headingId = useId();
  const { series, points, omittedComparisons } = comparison;
  const comparedLabel = series.find((entry) => entry.key === 'comparison')?.label;
  const note = omittedNote(omittedComparisons, comparedLabel);

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-card border border-line bg-card px-4.5 py-4 shadow-card"
    >
      <header>
        <h2 id={headingId} className="text-section">
          Attainment by product: {heading(series)}
        </h2>
        <p className="text-caption text-muted">Forecast attainment, {periodLabel}</p>
      </header>
      {note ? <p className="text-caption text-muted">{note}</p> : null}
      <div className="w-full">
        <AttainmentRadar series={series} points={points} />
      </div>
      <table className="w-full border-collapse text-label">
        <caption className="sr-only">
          Forecast attainment by product, {heading(series)}, {periodLabel}
        </caption>
        <thead>
          <tr className="border-b border-line text-caption text-muted">
            <th scope="col" className="py-1.5 text-left font-normal">
              Product
            </th>
            {series.map((entry) => (
              <th key={entry.key} scope="col" className="py-1.5 text-right font-normal">
                {entry.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.productId} className="border-b border-line-soft last:border-0">
              <th scope="row" className="py-1.5 text-left font-normal">
                {point.product}
              </th>
              {series.map((entry) => (
                <td key={entry.key} className="py-1.5 text-right tabular-nums">
                  {percentOrBlank(point[entry.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
