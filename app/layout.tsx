import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { WebVitals } from '@/components/observability/WebVitals';
import { ThresholdsProvider } from '@/lib/thresholds/use-thresholds';

import './globals.css';

export const metadata: Metadata = {
  title: 'Market Operations',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <WebVitals />
        <ThresholdsProvider>{children}</ThresholdsProvider>
      </body>
    </html>
  );
}
