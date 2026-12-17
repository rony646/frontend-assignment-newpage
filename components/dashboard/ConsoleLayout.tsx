'use client';

import type { ReactNode } from 'react';

import { AssistantRail } from '@/components/chat/AssistantRail';
import { PanelBoundary } from '@/components/observability/PanelBoundary';
import { useRailCollapsed } from '@/lib/layout/use-rail-collapsed';

const COLUMNS_OPEN = 'xl:grid-cols-[minmax(0,1fr)_404px]';
const COLUMNS_COLLAPSED = 'xl:grid-cols-[minmax(0,1fr)_56px]';
const COLUMNS_TRANSITION = 'xl:transition-[grid-template-columns]';

export function ConsoleLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { collapsed, animated } = useRailCollapsed();
  const columns = collapsed ? COLUMNS_COLLAPSED : COLUMNS_OPEN;

  return (
    <div
      className={`grid items-start gap-3.5 p-7.5 ${columns} ${animated ? COLUMNS_TRANSITION : ''}`}
    >
      <main className="flex min-w-0 flex-col gap-4">{children}</main>
      <PanelBoundary name="Assistant">
        <AssistantRail />
      </PanelBoundary>
    </div>
  );
}
