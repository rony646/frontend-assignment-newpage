import type { Status } from '@/lib/schemas/dataset';
import type { StatusShape } from '@/lib/theme/tokens';
import { STATUS_TOKENS } from '@/lib/theme/tokens';

type StatusBadgeProps = {
  status: Status;
};

const STATUS_TEXT_CLASSES: Record<Status, string> = {
  on_track: 'text-on-track',
  at_risk: 'text-at-risk',
  off_track: 'text-off-track',
};

const SHAPE_SIZE_PX = 10;

export function ShapeMark({ shape }: { shape: StatusShape }) {
  return (
    <svg
      viewBox="0 0 10 10"
      width={SHAPE_SIZE_PX}
      height={SHAPE_SIZE_PX}
      aria-hidden
      data-shape={shape}
      className="fill-current"
    >
      {shape === 'circle' ? <circle cx="5" cy="5" r="5" /> : null}
      {shape === 'triangle' ? <polygon points="5,0 10,10 0,10" /> : null}
      {shape === 'square' ? <rect width="10" height="10" /> : null}
    </svg>
  );
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, shape } = STATUS_TOKENS[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-label font-semibold ${STATUS_TEXT_CLASSES[status]}`}
    >
      <ShapeMark shape={shape} />
      {label}
    </span>
  );
}
