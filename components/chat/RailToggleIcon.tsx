type RailToggleIconProps = {
  direction: 'collapse' | 'expand';
};

const CHEVRON_PATHS = {
  collapse: 'M6 4l4 4-4 4',
  expand: 'M10 4L6 8l4 4',
};

export function RailToggleIcon({ direction }: RailToggleIconProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={CHEVRON_PATHS[direction]} />
    </svg>
  );
}
