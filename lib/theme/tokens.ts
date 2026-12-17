export const STATUSES = ['on_track', 'at_risk', 'off_track'] as const;

export type Status = (typeof STATUSES)[number];

export type StatusShape = 'circle' | 'triangle' | 'square';

type StatusToken = {
  label: string;
  shape: StatusShape;
  color: string;
  tint: string;
};

export const STATUS_TOKENS: Record<Status, StatusToken> = {
  on_track: {
    label: 'On track',
    shape: 'circle',
    color: 'var(--color-on-track)',
    tint: 'var(--color-on-track-tint)',
  },
  at_risk: {
    label: 'At risk',
    shape: 'triangle',
    color: 'var(--color-at-risk)',
    tint: 'var(--color-at-risk-tint)',
  },
  off_track: {
    label: 'Off track',
    shape: 'square',
    color: 'var(--color-off-track)',
    tint: 'var(--color-off-track-tint)',
  },
};

export const CHART_COLORS = {
  ink: 'var(--color-ink)',
  muted: 'var(--color-muted)',
  faint: 'var(--color-faint)',
  line: 'var(--color-line)',
  lineSoft: 'var(--color-line-soft)',
  accent: 'var(--color-accent)',
  notInPortfolio: 'var(--color-not-in-portfolio)',
} as const;

type ScaleStop = {
  percent: number;
  color: string;
};

export const ATTAINMENT_STOPS = [
  { percent: 88, color: 'var(--color-attainment-88)' },
  { percent: 94, color: 'var(--color-attainment-94)' },
  { percent: 100, color: 'var(--color-attainment-100)' },
  { percent: 104, color: 'var(--color-attainment-104)' },
  { percent: 108, color: 'var(--color-attainment-108)' },
] as const satisfies readonly ScaleStop[];

const PERCENT_SCALE = 100;

function blend(lower: ScaleStop, upper: ScaleStop, percent: number): string {
  if (percent >= upper.percent) {
    return upper.color;
  }
  const weight = (percent - lower.percent) / (upper.percent - lower.percent);
  const upperShare = Math.round(weight * PERCENT_SCALE);
  return `color-mix(in oklab, ${lower.color}, ${upper.color} ${upperShare}%)`;
}

export function attainmentColor(percent: number): string {
  let lower: ScaleStop = ATTAINMENT_STOPS[0];
  for (const upper of ATTAINMENT_STOPS) {
    if (percent <= upper.percent) {
      return percent <= lower.percent ? lower.color : blend(lower, upper, percent);
    }
    lower = upper;
  }
  return lower.color;
}
