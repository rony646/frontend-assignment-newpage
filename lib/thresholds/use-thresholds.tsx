'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useOptimistic,
  useState,
  type ReactNode,
} from 'react';

import { DEFAULT_THRESHOLDS, deriveStatus, type StatusKpi } from '@/lib/data/status';
import type { Status } from '@/lib/schemas/dataset';
import type { Thresholds } from '@/lib/schemas/thresholds';

type ThresholdsContextValue = {
  thresholds: Thresholds;
  saved: Thresholds;
  showPending: (next: Thresholds) => void;
  commit: (next: Thresholds) => void;
};

const ThresholdsContext = createContext<ThresholdsContextValue | null>(null);

export function ThresholdsProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [saved, setSaved] = useState<Thresholds>(DEFAULT_THRESHOLDS);
  const [thresholds, setPending] = useOptimistic(saved);
  const value = useMemo(
    () => ({ thresholds, saved, showPending: setPending, commit: setSaved }),
    [thresholds, saved, setPending],
  );
  return <ThresholdsContext.Provider value={value}>{children}</ThresholdsContext.Provider>;
}

export function useThresholds(): ThresholdsContextValue {
  const value = useContext(ThresholdsContext);
  if (!value) {
    throw new Error('useThresholds must be used inside ThresholdsProvider');
  }
  return value;
}

export function useStatusOf(): (kpi: StatusKpi) => Status {
  const { thresholds } = useThresholds();
  return useCallback((kpi: StatusKpi) => deriveStatus(kpi, thresholds), [thresholds]);
}
