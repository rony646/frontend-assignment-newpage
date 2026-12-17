'use client';

import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';

import { CHART_COLORS } from '@/lib/theme/tokens';

const SPARKLINE_HEIGHT = 32;
const STROKE_WIDTH = 1.5;
const SPARKLINE_MARGIN = { top: 2, right: 2, bottom: 2, left: 2 };

type SparklineProps = {
  values: readonly number[];
};

export function Sparkline({ values }: SparklineProps) {
  const points = values.map((value, index) => ({ index, value }));
  return (
    <div aria-hidden data-testid="sparkline" className="h-8 w-full">
      <ResponsiveContainer width="100%" height={SPARKLINE_HEIGHT}>
        <LineChart data={points} margin={SPARKLINE_MARGIN} accessibilityLayer={false}>
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={CHART_COLORS.muted}
            strokeWidth={STROKE_WIDTH}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
