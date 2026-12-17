import { Button } from '@/components/ui/Button';
import { ShapeMark } from '@/components/ui/StatusBadge';

type ErrorFallbackProps = {
  title: string;
  onRetry: () => void;
};

export const FALLBACK_DETAIL =
  'Something went wrong while drawing it. The rest of the page still works.';

export function ErrorFallback({ title, onRetry }: ErrorFallbackProps) {
  return (
    <section
      role="alert"
      className="flex flex-col items-start gap-2 rounded-card border border-off-track-tint bg-card px-4.5 py-4 shadow-card"
    >
      <p className="inline-flex items-center gap-1.5 text-section text-off-track">
        <ShapeMark shape="square" />
        {title}
      </p>
      <p className="text-body text-muted">{FALLBACK_DETAIL}</p>
      <Button onClick={onRetry}>Retry</Button>
    </section>
  );
}
