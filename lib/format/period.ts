const LOCALE = 'en-US';
const PERIOD_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

const periodFormat = new Intl.DateTimeFormat(LOCALE, {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const monthFormat = new Intl.DateTimeFormat(LOCALE, { month: 'short', timeZone: 'UTC' });

function periodDate(period: string): Date {
  const match = PERIOD_PATTERN.exec(period);
  if (!match) {
    throw new RangeError(`Invalid period: ${period}`);
  }
  const [, year, month] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1));
}

export function formatPeriod(period: string): string {
  return periodFormat.format(periodDate(period));
}

export function formatMonth(period: string): string {
  return monthFormat.format(periodDate(period));
}
