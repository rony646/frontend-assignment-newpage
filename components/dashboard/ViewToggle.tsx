'use client';

import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { VIEWS, type View } from '@/lib/url/url-state';
import { useUrlState } from '@/lib/url/use-url-state';

const VIEW_OPTIONS = [
  { value: 'executive', label: 'Executive' },
  { value: 'analyst', label: 'Analyst' },
] as const satisfies readonly { value: View; label: string }[];

function isView(value: string): value is View {
  return VIEWS.some((view) => view === value);
}

export function ViewToggle() {
  const url = useUrlState();

  const selectView = (value: string) => {
    if (isView(value)) {
      url.setView(value);
    }
  };

  return (
    <div className="ml-auto">
      <SegmentedControl
        label="Audience"
        value={url.view}
        options={VIEW_OPTIONS}
        onValueChange={selectView}
      />
    </div>
  );
}
