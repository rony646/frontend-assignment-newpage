'use client';

import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { FOCUS_RING } from './focus';

export type SegmentOption = {
  value: string;
  label: string;
};

type SegmentedControlProps = {
  label: string;
  value: string;
  options: readonly SegmentOption[];
  onValueChange: (value: string) => void;
};

export function SegmentedControl({ label, value, options, onValueChange }: SegmentedControlProps) {
  const selectNonEmpty = (next: string) => {
    if (next) {
      onValueChange(next);
    }
  };
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      onValueChange={selectNonEmpty}
      className="inline-flex gap-0.5 rounded-control border border-line bg-card p-0.5"
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className={`rounded-small px-3 py-1 text-label text-muted transition-colors data-[state=on]:bg-accent data-[state=on]:text-card ${FOCUS_RING}`}
        >
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
