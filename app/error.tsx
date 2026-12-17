'use client';

import { useEffect } from 'react';

import { ErrorFallback } from '@/components/observability/ErrorFallback';
import { reportClientError } from '@/lib/observability/send-report';

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    reportClientError('Page', error);
  }, [error]);

  return (
    <main className="p-7.5">
      <ErrorFallback title="The console could not be shown" onRetry={reset} />
    </main>
  );
}
