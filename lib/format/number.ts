const LOCALE = 'en-US';
const COMPACT_THRESHOLD = 1_000_000;
const COMPACT_DECIMALS = 1;
const COMPACT_MIN_DECIMALS = 0;
const FULL_CURRENCY_DECIMALS = 0;
const PERCENT_DECIMALS = 1;
const PERCENT_SCALE = 100;
const POINTS_UNIT = 'pts';

export function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency,
    maximumFractionDigits: FULL_CURRENCY_DECIMALS,
  }).format(value);
}

export function formatCompactCurrency(value: number, currency: string): string {
  if (Math.abs(value) < COMPACT_THRESHOLD) {
    return formatCurrency(value, currency);
  }
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency,
    notation: 'compact',
    minimumFractionDigits: COMPACT_MIN_DECIMALS,
    maximumFractionDigits: COMPACT_DECIMALS,
  }).format(value);
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat(LOCALE, {
    notation: 'compact',
    maximumFractionDigits: COMPACT_DECIMALS,
  }).format(value);
}

function percentFormat(signDisplay: Intl.NumberFormatOptions['signDisplay']): Intl.NumberFormat {
  return new Intl.NumberFormat(LOCALE, {
    style: 'percent',
    minimumFractionDigits: PERCENT_DECIMALS,
    maximumFractionDigits: PERCENT_DECIMALS,
    signDisplay,
  });
}

export function formatPercent(value: number): string {
  return percentFormat('auto').format(value / PERCENT_SCALE);
}

export function formatSignedPercent(value: number): string {
  return percentFormat('exceptZero').format(value / PERCENT_SCALE);
}

export function formatSignedPoints(value: number): string {
  const points = new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: PERCENT_DECIMALS,
    maximumFractionDigits: PERCENT_DECIMALS,
    signDisplay: 'exceptZero',
  }).format(value);
  return `${points} ${POINTS_UNIT}`;
}

export function formatSignedCount(value: number): string {
  return new Intl.NumberFormat(LOCALE, { signDisplay: 'exceptZero' }).format(value);
}
