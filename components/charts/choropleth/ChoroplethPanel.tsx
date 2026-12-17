'use client';

import { useEffect, useId, useMemo } from 'react';

import { summarizeAttainment, type MarketMapRow } from '@/lib/data/map';
import { formatPercent } from '@/lib/format/number';
import { countryNames } from '@/lib/geo/atlas';
import { matchMarkets } from '@/lib/geo/match';
import { useUrlState } from '@/lib/url/use-url-state';

import { AttainmentLegend } from './AttainmentLegend';
import { ChoroplethMap } from './ChoroplethMap';
import { MarketAttainmentTable } from './MarketAttainmentTable';

type ChoroplethPanelProps = {
  rows: readonly MarketMapRow[];
  currency: string;
  scopeLabel: string;
};

const SHOW_DEV_WARNINGS = process.env.NODE_ENV !== 'production';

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

  const { marketByCountry, unmatched } = useMemo(() => matchMarkets(countryNames, rows), [rows]);
  const unmatchedNames = unmatched.map((row) => row.name).join(', ');

  useEffect(() => {
    if (SHOW_DEV_WARNINGS && unmatchedNames) {
      console.warn(`Markets missing from the map atlas: ${unmatchedNames}`);
    }
  }, [unmatchedNames]);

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
      {SHOW_DEV_WARNINGS && unmatchedNames ? (
        <p
          role="alert"
          className="rounded-small border border-off-track px-3 py-2 text-label text-off-track"
        >
          Not on the map, no atlas country matches: {unmatchedNames}
        </p>
      ) : null}
      <p id={summaryId} className="sr-only">
        {mapSummary(rows, scopeLabel)}
      </p>
      <ChoroplethMap
        rowByCountry={marketByCountry}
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
