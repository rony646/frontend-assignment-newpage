'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { MARKETS_TABLE_ID } from '@/components/dashboard/MarketsTable';
import { FOCUS_RING } from '@/components/ui/focus';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Sparkline } from '@/components/ui/Sparkline';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { AttentionTile, Figure, KpiTiles as KpiTilesData } from '@/lib/data/kpi-tiles';
import { needsAttention, type StatusKpi } from '@/lib/data/status';
import {
  formatCompactCurrency,
  formatPercent,
  formatSignedCount,
  formatSignedPercent,
  formatSignedPoints,
} from '@/lib/format/number';
import { formatPeriod } from '@/lib/format/period';
import type { Status } from '@/lib/schemas/dataset';
import { useStatusOf } from '@/lib/thresholds/use-thresholds';
import { attainmentColor } from '@/lib/theme/tokens';
import { useUrlState } from '@/lib/url/use-url-state';
import { COMPARISONS, type Comparison } from '@/lib/url/url-state';

const HEADING_ID = 'kpi-tiles-heading';
const PERCENT_SCALE = 100;

const COMPARISON_LABELS: Record<Comparison, string> = {
  'prior-year': 'vs prior year',
  'prior-month': 'vs prior month',
};

const COMPARISON_OPTIONS = COMPARISONS.map((value) => ({
  value,
  label: COMPARISON_LABELS[value],
}));

function isComparison(value: string): value is Comparison {
  return COMPARISONS.some((comparison) => comparison === value);
}

type DeltaFormat = (current: number, previous: number) => string | null;

function percentChange(current: number, previous: number): string | null {
  if (previous === 0) {
    return null;
  }
  return formatSignedPercent((current / previous - 1) * PERCENT_SCALE);
}

function pointChange(current: number, previous: number): string {
  return formatSignedPoints(current - previous);
}

function countChange(current: number, previous: number): string {
  return formatSignedCount(current - previous);
}

function deltaText(
  current: number,
  previous: number | null,
  comparisonPeriod: string | null,
  format: DeltaFormat,
): string {
  const change = previous === null ? null : format(current, previous);
  if (change === null || comparisonPeriod === null) {
    return 'No comparison period in the data';
  }
  return `${change} vs ${formatPeriod(comparisonPeriod)}`;
}

type TileProps = {
  label: string;
  value: ReactNode;
  delta: string;
  trend: readonly number[];
  aside?: ReactNode;
};

function Tile({ label, value, delta, trend, aside }: TileProps) {
  return (
    <li className="flex flex-col gap-1.5 rounded-card border border-line bg-card px-4.5 py-4 shadow-card">
      <h3 className="text-label text-muted">{label}</h3>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-metric tabular-nums">{value}</p>
        {aside}
      </div>
      <p className="text-caption text-muted tabular-nums">{delta}</p>
      <Sparkline values={trend} />
    </li>
  );
}

function attentionLabel(period: string, statusPeriod: string): string {
  const label = 'Markets needing attention';
  return period === statusPeriod ? label : `${label}, ${formatPeriod(statusPeriod)}`;
}

function attentionCount(kpis: readonly StatusKpi[], statusOf: (kpi: StatusKpi) => Status): number {
  return kpis.filter((kpi) => needsAttention(statusOf(kpi))).length;
}

function attentionFigure(tile: AttentionTile, statusOf: (kpi: StatusKpi) => Status): Figure {
  const previous = tile.markets.map((market) => market.previous);
  const known = previous.filter((kpi) => kpi !== null);
  const months = tile.markets[0]?.trend.length ?? 0;
  return {
    value: attentionCount(
      tile.markets.map((market) => market.latest),
      statusOf,
    ),
    previous: known.length === previous.length ? attentionCount(known, statusOf) : null,
    trend: Array.from({ length: months }, (_, month) =>
      attentionCount(
        tile.markets.flatMap((market) => market.trend[month] ?? []),
        statusOf,
      ),
    ),
  };
}

type KpiTilesProps = {
  tiles: KpiTilesData;
  currency: string;
};

export function KpiTiles({ tiles, currency }: KpiTilesProps) {
  const url = useUrlState();
  const statusOf = useStatusOf();
  const { revenue, attainment, growth, comparisonPeriod } = tiles;
  const attention = attentionFigure(tiles.attention, statusOf);
  const scopeStatus = statusOf({
    forecastAttainmentPct: attainment.value,
    growthPct: growth.value,
  });
  const delta = (figure: Figure, format: DeltaFormat) =>
    deltaText(figure.value, figure.previous, comparisonPeriod, format);

  const selectComparison = (value: string) => {
    if (isComparison(value)) {
      url.setComparison(value);
    }
  };

  return (
    <section aria-labelledby={HEADING_ID} className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={HEADING_ID} className="text-section">
          Key figures, {formatPeriod(tiles.period)}
        </h2>
        <SegmentedControl
          label="Compare against"
          value={url.comparison}
          options={COMPARISON_OPTIONS}
          onValueChange={selectComparison}
        />
      </div>
      <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Tile
          label="Revenue"
          value={formatCompactCurrency(revenue.value, currency)}
          delta={delta(revenue, percentChange)}
          trend={revenue.trend}
        />
        <Tile
          label="Forecast attainment"
          value={
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden
                data-testid="attainment-swatch"
                className="size-3 rounded-cell"
                style={{ backgroundColor: attainmentColor(attainment.value) }}
              />
              {formatPercent(attainment.value)}
            </span>
          }
          delta={delta(attainment, pointChange)}
          trend={attainment.trend}
          aside={<StatusBadge status={scopeStatus} />}
        />
        <Tile
          label="Growth vs prior year"
          value={
            <span className={growth.value < 0 ? 'text-off-track' : 'text-ink'}>
              {formatSignedPercent(growth.value)}
            </span>
          }
          delta={delta(growth, pointChange)}
          trend={growth.trend}
        />
        <Tile
          label={attentionLabel(tiles.period, tiles.attention.period)}
          value={`${attention.value} of ${tiles.attention.markets.length}`}
          delta={deltaText(
            attention.value,
            attention.previous,
            tiles.attention.comparisonPeriod,
            countChange,
          )}
          trend={attention.trend}
          aside={
            <Link
              href={`${url.hrefFor({ attention: true })}#${MARKETS_TABLE_ID}`}
              className={`rounded-small text-label text-accent hover:underline ${FOCUS_RING}`}
            >
              Show these markets
            </Link>
          }
        />
      </ul>
    </section>
  );
}
