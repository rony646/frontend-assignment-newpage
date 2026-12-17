type ChartPlaceholderProps = {
  height?: number;
  aspectRatio?: string;
};

export function ChartPlaceholder({ height, aspectRatio }: ChartPlaceholderProps) {
  return (
    <div
      aria-hidden
      style={{ height, aspectRatio }}
      className="w-full rounded-small bg-line-soft motion-safe:animate-pulse"
    />
  );
}
