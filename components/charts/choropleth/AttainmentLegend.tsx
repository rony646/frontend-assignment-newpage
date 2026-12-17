import { ATTAINMENT_STOPS } from '@/lib/theme/tokens';

type StopPercent = (typeof ATTAINMENT_STOPS)[number]['percent'];

const STOP_SWATCH_CLASSES: Record<StopPercent, string> = {
  88: 'bg-attainment-88',
  94: 'bg-attainment-94',
  100: 'bg-attainment-100',
  104: 'bg-attainment-104',
  108: 'bg-attainment-108',
};

const FIRST_STOP = ATTAINMENT_STOPS[0].percent;
const LAST_STOP = ATTAINMENT_STOPS[ATTAINMENT_STOPS.length - 1]?.percent;

function stopLabel(percent: StopPercent): string {
  if (percent === FIRST_STOP) {
    return `≤${percent}%`;
  }
  if (percent === LAST_STOP) {
    return `≥${percent}%`;
  }
  return `${percent}%`;
}

export function AttainmentLegend() {
  return (
    <div className="flex flex-wrap items-end gap-4 text-caption text-muted">
      <figure aria-label="Forecast attainment colour scale" className="flex flex-col gap-1">
        <figcaption className="sr-only">Forecast attainment colour scale</figcaption>
        <ol className="flex">
          {ATTAINMENT_STOPS.map((stop) => (
            <li key={stop.percent} className="flex w-11 flex-col items-center gap-1">
              <span aria-hidden className={`h-2.5 w-full ${STOP_SWATCH_CLASSES[stop.percent]}`} />
              <span className="tabular-nums">{stopLabel(stop.percent)}</span>
            </li>
          ))}
        </ol>
      </figure>
      <p className="flex items-center gap-1.5">
        <span aria-hidden className="size-2.5 rounded-[2px] bg-not-in-portfolio" />
        Not in portfolio
      </p>
    </div>
  );
}
