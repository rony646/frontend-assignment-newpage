'use client';

import dynamic from 'next/dynamic';

export const LazyHeatMap = dynamic(() => import('./HeatMap').then((module) => module.HeatMap), {
  loading: () => null,
});
