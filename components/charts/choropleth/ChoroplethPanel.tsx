'use client';

import dynamic from 'next/dynamic';
import { useId } from 'react';

import { ChartPlaceholder } from '@/components/ui/ChartPlaceholder';
import { summarizeAttainment, type MarketMapRow } from '@/lib/data/map';
import { formatPercent } from '@/lib/format/number';
import { MAP_SIZE } from '@/lib/geo/map-size';
import { useUrlState } from '@/lib/url/use-url-state';

import { AttainmentLegend } from './AttainmentLegend';
import { MarketAttainmentTable } from './MarketAttainmentTable';

type ChoroplethPanelProps = {
  rows: readonly MarketMapRow[];
  currency: string;
  scopeLabel: string;
};

const MAP_ASPECT_RATIO = `${MAP_SIZE.width} / ${MAP_SIZE.height}`;

const ChoroplethMap = dynamic(
  () => import('./ChoroplethMap').then((module) => module.ChoroplethMap),
  { ssr: false, loading: () => <ChartPlaceholder aspectRatio={MAP_ASPECT_RATIO} /> },
);

function mapSummary(rows: readonly MarketMapRow[], scopeLabel: string): string {
  const summary = summarizeAttainment(rows);
  if (!summary) {
    return `No markets to show for ${scopeLabel}.`;
  }
  const { highest, lowest, belowTarget } = summary;
  return `${rows.length} markets, ${scopeLabel}. Highest attainment ${highest.name} at ${formatPercent(highest.attainmentPct)}, lowest ${lowest.name} at ${formatPercent(lowest.attainmentPct)}. ${belowTarget} below forecast. The table below lists every market.`;
}

export function ChoroplethPanel({ rows, currency, scopeLabel }: ChoroplethPanelProps) {
  const url = useUrlState();
  const headingId = useId();
  const summaryId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-card border border-line bg-card px-4.5 py-4 shadow-card"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="text-section">
          Forecast attainment by market
        </h2>
        <AttainmentLegend />
      </header>
      <p id={summaryId} className="sr-only">
        {mapSummary(rows, scopeLabel)}
      </p>
      <ChoroplethMap
        rows={rows}
        selectedMarketId={url.marketId}
        onSelect={url.selectMarket}
        labelledBy={headingId}
        describedBy={summaryId}
      />
      <MarketAttainmentTable
        rows={rows}
        caption={`Revenue, growth and forecast attainment by market, ${scopeLabel}`}
        currency={currency}
        selectedMarketId={url.marketId}
        onSelect={url.selectMarket}
      />
    </section>
  );
}
