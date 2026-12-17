'use client';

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
  type RadarSeriesKey,
} from '@/lib/data/radar';
import { formatPercent } from '@/lib/format/number';
import { CHART_COLORS } from '@/lib/theme/tokens';

import { percentOrBlank } from './percent';
import { RADAR_HEIGHT } from './size';

const FILL_OPACITY = 0.12;
const STROKE_WIDTH = 1.8;
const COMPARISON_DASH = '5 3';
const AXIS_FONT_SIZE = 11;
const RADIUS_AXIS_ANGLE = 54;

const SERIES_STYLE: Record<RadarSeriesKey, { color: string; dash?: string }> = {
  scope: { color: CHART_COLORS.accent },
  comparison: { color: CHART_COLORS.muted, dash: COMPARISON_DASH },
};

type AttainmentRadarProps = Pick<RadarComparison, 'series' | 'points'>;

export function AttainmentRadar({ series, points }: AttainmentRadarProps) {
  const [low, high] = radarDomain(points);
  const tickCount = (high - low) / RADAR_TICK_STEP + 1;

  return (
    <ResponsiveContainer width="100%" height={RADAR_HEIGHT}>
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
  );
}
