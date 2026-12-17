const LOCALE = 'en-US';
const PERIOD_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

const periodFormat = new Intl.DateTimeFormat(LOCALE, {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatPeriod(period: string): string {
  const match = PERIOD_PATTERN.exec(period);
  if (!match) {
    throw new RangeError(`Invalid period: ${period}`);
  }
  const [, year, month] = match;
  return periodFormat.format(new Date(Date.UTC(Number(year), Number(month) - 1)));
}
