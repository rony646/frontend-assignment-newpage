'use client';

import { useReportWebVitals } from 'next/web-vitals';

import { sendVitals } from '@/lib/observability/send-report';
import { webVitalNameSchema } from '@/lib/schemas/observability';

type ReportedMetric = Parameters<Parameters<typeof useReportWebVitals>[0]>[0];

function reportMetric({ name, value, rating, id }: ReportedMetric): void {
  const tracked = webVitalNameSchema.safeParse(name);
  if (!tracked.success) return;
  sendVitals({
    type: 'web-vital',
    name: tracked.data,
    value,
    rating,
    id,
    path: window.location.pathname,
  });
}

export function WebVitals() {
  useReportWebVitals(reportMetric);
  return null;
}
