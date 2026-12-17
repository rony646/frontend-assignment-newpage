'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { MonthlyDrop, TimeSeriesPoint } from '@/lib/data/time-series';
import type { Anomaly } from '@/lib/schemas/dataset';
import { formatCompactCurrency, formatSignedPercent } from '@/lib/format/number';
import { formatMonth, formatPeriod } from '@/lib/format/period';
import { CHART_COLORS, STATUS_TOKENS } from '@/lib/theme/tokens';

import { DRAW_ORDER, SERIES } from './series';
import { TIME_SERIES_HEIGHT } from './size';

const Y_AXIS_WIDTH = 56;
const TICK_INTERVAL = 2;
const TICK_FONT_SIZE = 11;
const MARKER_SIZE = 6;
const LABEL_OFFSET = 10;
const CHART_MARGIN = { top: 16, right: 12, bottom: 0, left: 0 };
const DROP_COLOR = STATUS_TOKENS.off_track.color;
const SURFACE_FOCUS =
  '[&_.recharts-surface:focus:not(:focus-visible)]:outline-none [&_.recharts-surface:focus-visible]:outline-2 [&_.recharts-surface:focus-visible]:outline-offset-2 [&_.recharts-surface:focus-visible]:outline-accent';

type TimeSeriesChartProps = {
  points: readonly TimeSeriesPoint[];
  drop: MonthlyDrop | null;
  anomalies: readonly Anomaly[];
  currency: string;
  labelledBy: string;
  describedBy: string;
};

type MarkerProps = { cx?: number; cy?: number };

function DropMarker({ cx = 0, cy = 0 }: MarkerProps) {
  const top = cy + MARKER_SIZE;
  const bottom = cy - MARKER_SIZE;
  return (
    <polygon
      points={`${cx - MARKER_SIZE},${bottom} ${cx + MARKER_SIZE},${bottom} ${cx},${top}`}
      fill={DROP_COLOR}
    />
  );
}

type TooltipBodyProps = {
  point: TimeSeriesPoint | undefined;
  anomaly: Anomaly | undefined;
  currency: string;
};

function TooltipBody({ point, anomaly, currency }: TooltipBodyProps) {
  if (!point) {
    return null;
  }
  const money = (value: number) => formatCompactCurrency(value, currency);
  return (
    <div className="rounded-small border border-line bg-card px-3 py-2 text-caption shadow-card">
      <p className="mb-1 font-semibold text-ink">{formatPeriod(point.period)}</p>
      <dl className="grid grid-cols-[auto_auto] gap-x-3 tabular-nums">
        {SERIES.map((series) => (
          <div key={series.key} className="contents">
            <dt className="text-muted">{series.label}</dt>
            <dd className="text-right text-ink">{money(point[series.key])}</dd>
          </div>
        ))}
        <dt className="text-muted">Gap to forecast</dt>
        <dd className={`text-right ${point.gap < 0 ? 'text-off-track' : 'text-ink'}`}>
          {point.gap > 0 ? '+' : ''}
          {money(point.gap)} ({formatSignedPercent(point.gapPct)})
        </dd>
      </dl>
      {anomaly ? (
        <p className="mt-1.5 max-w-56 text-off-track">
          <span className="font-semibold capitalize">{anomaly.type}:</span> {anomaly.note}
        </p>
      ) : null}
    </div>
  );
}

export function TimeSeriesChart({
  points,
  drop,
  anomalies,
  currency,
  labelledBy,
  describedBy,
}: TimeSeriesChartProps) {
  const pointByPeriod = new Map(points.map((point) => [point.period, point]));
  const anomalyByPeriod = new Map(anomalies.map((anomaly) => [anomaly.period, anomaly]));
  const dropPoint = drop ? pointByPeriod.get(drop.period) : undefined;
  const tick = { fill: CHART_COLORS.faint, fontSize: TICK_FONT_SIZE };

  return (
    <ResponsiveContainer width="100%" height={TIME_SERIES_HEIGHT} className={SURFACE_FOCUS}>
      <LineChart
        data={[...points]}
        margin={CHART_MARGIN}
        accessibilityLayer
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
      >
        <CartesianGrid stroke={CHART_COLORS.lineSoft} vertical={false} />
        <XAxis
          dataKey="period"
          tickFormatter={formatMonth}
          interval={TICK_INTERVAL}
          tick={tick}
          tickLine={false}
          axisLine={{ stroke: CHART_COLORS.line }}
        />
        <YAxis
          width={Y_AXIS_WIDTH}
          tickFormatter={(value: number) => formatCompactCurrency(value, currency)}
          tick={tick}
          tickLine={false}
          axisLine={false}
          domain={['auto', 'auto']}
        />
        <Tooltip
          cursor={{ stroke: CHART_COLORS.line }}
          content={({ label }) => (
            <TooltipBody
              point={pointByPeriod.get(String(label))}
              anomaly={anomalyByPeriod.get(String(label))}
              currency={currency}
            />
          )}
        />
        {DRAW_ORDER.map((series) => (
          <Line
            key={series.key}
            dataKey={series.key}
            name={series.label}
            type="monotone"
            stroke={series.color}
            strokeWidth={series.width}
            strokeDasharray={series.dash}
            strokeLinecap="round"
            dot={false}
            isAnimationActive={false}
          />
        ))}
        {drop && dropPoint ? (
          <ReferenceDot
            x={drop.period}
            y={dropPoint.actual}
            shape={DropMarker}
            label={{
              value: `${formatMonth(drop.period)} dip ${formatSignedPercent(drop.changePct)}`,
              position: 'left',
              offset: LABEL_OFFSET,
              fill: DROP_COLOR,
              fontSize: TICK_FONT_SIZE,
            }}
          />
        ) : null}
        {anomalies.map((anomaly) => {
          const point = pointByPeriod.get(anomaly.period);
          return point ? (
            <ReferenceDot
              key={anomaly.period}
              x={anomaly.period}
              y={point.actual}
              shape={DropMarker}
              label={{
                value: `${formatMonth(anomaly.period)} ${anomaly.type}`,
                position: 'left',
                offset: LABEL_OFFSET,
                fill: DROP_COLOR,
                fontSize: TICK_FONT_SIZE,
              }}
            />
          ) : null;
        })}
      </LineChart>
    </ResponsiveContainer>
  );
}
