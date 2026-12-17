import { SERIES } from './series';

const SAMPLE_WIDTH = 20;
const SAMPLE_HEIGHT = 6;
const SAMPLE_MIDDLE = 3;

export function SeriesLegend() {
  return (
    <ul className="flex flex-wrap items-center gap-3.5 text-caption text-muted">
      {SERIES.map((series) => (
        <li key={series.key} className="flex items-center gap-1.5">
          <svg aria-hidden width={SAMPLE_WIDTH} height={SAMPLE_HEIGHT}>
            <line
              x1={0}
              x2={SAMPLE_WIDTH}
              y1={SAMPLE_MIDDLE}
              y2={SAMPLE_MIDDLE}
              stroke={series.color}
              strokeWidth={series.width}
              strokeDasharray={series.dash}
            />
          </svg>
          {series.label}
        </li>
      ))}
    </ul>
  );
}
