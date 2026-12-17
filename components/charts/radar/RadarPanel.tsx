'use client';

import { useId } from 'react';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import {
  RADAR_TICK_STEP,
  radarDomain,
  type RadarComparison,
  type RadarSeries,
  type RadarSeriesKey,
} from '@/lib/data/radar';
import { formatPercent } from '@/lib/format/number';
import { CHART_COLORS } from '@/lib/theme/tokens';

const CHART_HEIGHT = 260;
const FILL_OPACITY = 0.12;
const STROKE_WIDTH = 1.8;
const COMPARISON_DASH = '5 3';
const AXIS_FONT_SIZE = 11;
const RADIUS_AXIS_ANGLE = 54;

const SERIES_STYLE: Record<RadarSeriesKey, { color: string; dash?: string }> = {
  scope: { color: CHART_COLORS.accent },
  comparison: { color: CHART_COLORS.muted, dash: COMPARISON_DASH },
};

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

function percentOrBlank(value: unknown): string {
  return typeof value === 'number' ? formatPercent(value) : '';
}

export function RadarPanel({ comparison, periodLabel }: RadarPanelProps) {
  const headingId = useId();
  const { series, points, omittedComparisons } = comparison;
  const comparedLabel = series.find((entry) => entry.key === 'comparison')?.label;
  const note = omittedNote(omittedComparisons, comparedLabel);
  const [low, high] = radarDomain(points);
  const tickCount = (high - low) / RADAR_TICK_STEP + 1;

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
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <RadarChart data={points} accessibilityLayer>
            <PolarGrid stroke={CHART_COLORS.line} />
            <PolarAngleAxis
              dataKey="product"
              tick={{ fill: CHART_COLORS.muted, fontSize: AXIS_FONT_SIZE }}
            />
            <PolarRadiusAxis
              domain={[low, high]}
              tickCount={tickCount}
              angle={RADIUS_AXIS_ANGLE}
              tickFormatter={formatPercent}
              tick={{ fill: CHART_COLORS.faint, fontSize: AXIS_FONT_SIZE }}
              axisLine={false}
            />
            {series.map((entry) => (
              <Radar
                key={entry.key}
                name={entry.label}
                dataKey={entry.key}
                stroke={SERIES_STYLE[entry.key].color}
                strokeDasharray={SERIES_STYLE[entry.key].dash}
                strokeWidth={STROKE_WIDTH}
                fill={SERIES_STYLE[entry.key].color}
                fillOpacity={FILL_OPACITY}
                isAnimationActive={false}
              />
            ))}
            <Tooltip formatter={percentOrBlank} />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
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
