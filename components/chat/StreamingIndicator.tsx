type StreamingIndicatorProps = {
  wordCount: number;
};

export function StreamingIndicator({ wordCount }: StreamingIndicatorProps) {
  return (
    <p className="mt-2.5 flex items-center gap-2 text-caption text-muted">
      <span
        aria-hidden
        className="size-1.5 rounded-full bg-accent motion-safe:animate-pulse motion-reduce:hidden"
      />
      Generating answer…
      <span aria-hidden className="tabular-nums">
        {wordCount === 1 ? '1 word' : `${wordCount} words`}
      </span>
    </p>
  );
}

export function StreamingCaret() {
  return (
    <span
      aria-hidden
      className="ml-0.5 inline-block h-3.5 w-0.5 bg-accent align-[-2px] motion-safe:animate-pulse"
    />
  );
}
