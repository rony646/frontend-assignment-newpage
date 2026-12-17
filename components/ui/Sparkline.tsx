'use client';

import dynamic from 'next/dynamic';

const SparklineLine = dynamic(
  () => import('./SparklineLine').then((module) => module.SparklineLine),
  { ssr: false },
);

type SparklineProps = {
  values: readonly number[];
};

export function Sparkline({ values }: SparklineProps) {
  return (
    <div aria-hidden data-testid="sparkline" className="h-8 w-full">
      <SparklineLine values={values} />
    </div>
  );
}
