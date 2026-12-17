import { CHART_COLORS } from '@/lib/theme/tokens';

export type SeriesKey = 'actual' | 'forecast' | 'priorYear';

export type SeriesStyle = {
  key: SeriesKey;
  label: string;
  color: string;
  width: number;
  dash: string | undefined;
};

export const SERIES: readonly SeriesStyle[] = [
  { key: 'actual', label: 'Actual', color: CHART_COLORS.accent, width: 2, dash: undefined },
  { key: 'forecast', label: 'Forecast', color: CHART_COLORS.muted, width: 1.4, dash: '6 4' },
  { key: 'priorYear', label: 'Prior year', color: CHART_COLORS.faint, width: 1.4, dash: '2 3' },
];

export const DRAW_ORDER: readonly SeriesStyle[] = [...SERIES].reverse();
