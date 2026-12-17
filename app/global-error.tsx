'use client';

import { useEffect } from 'react';

import { ErrorFallback } from '@/components/observability/ErrorFallback';
import { reportClientError } from '@/lib/observability/send-report';

import './globals.css';

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    reportClientError('Root layout', error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main className="p-7.5">
          <ErrorFallback title="Market Operations could not load" onRetry={reset} />
        </main>
      </body>
    </html>
  );
}
