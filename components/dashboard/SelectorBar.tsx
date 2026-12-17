'use client';

import { Button } from '@/components/ui/Button';
import { FilterChip } from '@/components/ui/FilterChip';
import { Select, type SelectOption } from '@/components/ui/Select';
import {
  activeFilters,
  compareCandidates,
  marketsInRegion,
  type ActiveFilter,
} from '@/lib/data/selection';
import { formatPeriod } from '@/lib/format/period';
import { useUrlCatalog, useUrlState } from '@/lib/url/use-url-state';

const ALL_VALUE = 'all';
const NO_SELECTION = '';

type Named = { id: string; name: string };

function toOptions(entries: readonly Named[], allLabel: string): SelectOption[] {
  return [
    { value: ALL_VALUE, label: allLabel },
    ...entries.map((entry) => ({ value: entry.id, label: entry.name })),
  ];
}

function fromOption(value: string): string | null {
  return value === ALL_VALUE ? null : value;
}

export function SelectorBar() {
  const catalog = useUrlCatalog();
  const url = useUrlState();
  const filters = activeFilters(url, catalog);

  const periodOptions = catalog.meta.periods
    .toReversed()
    .map((period) => ({ value: period, label: formatPeriod(period) }));
  const compareOptions = compareCandidates(url, catalog).map((market) => ({
    value: market.id,
    label: market.name,
  }));

  const removeFilter = ({ kind, id }: ActiveFilter) => {
    switch (kind) {
      case 'region':
        return url.selectRegion(null);
      case 'market':
        return url.selectMarket(null);
      case 'product':
        return url.selectProduct(null);
      case 'period':
        return url.setPeriod(catalog.meta.latestPeriod);
      case 'compare':
        return url.setCompare(url.compare.filter((marketId) => marketId !== id));
    }
  };

  return (
    <section aria-label="Selection" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-2">
        <Select
          label="Region"
          value={url.regionId ?? ALL_VALUE}
          options={toOptions(catalog.regions, 'All regions')}
          onValueChange={(value) => url.selectRegion(fromOption(value))}
        />
        <Select
          label="Market"
          value={url.marketId ?? ALL_VALUE}
          options={toOptions(marketsInRegion(catalog, url.regionId), 'All markets')}
          onValueChange={(value) => url.selectMarket(fromOption(value))}
        />
        <Select
          label="Product"
          value={url.productId ?? ALL_VALUE}
          options={toOptions(catalog.products, 'All products')}
          onValueChange={(value) => url.selectProduct(fromOption(value))}
        />
        <Select
          label="Period"
          value={url.period}
          options={periodOptions}
          onValueChange={url.setPeriod}
        />
        <Select
          label="Compare"
          value={NO_SELECTION}
          placeholder="Add market"
          options={compareOptions}
          onValueChange={(marketId) => url.setCompare([...url.compare, marketId])}
        />
      </div>
      {filters.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <ul aria-label="Active filters" className="flex flex-wrap gap-2">
            {filters.map((active) => (
              <li key={`${active.kind}-${active.id}`}>
                <FilterChip label={active.label} onRemove={() => removeFilter(active)} />
              </li>
            ))}
          </ul>
          <Button onClick={url.clearScope}>Clear all</Button>
        </div>
      ) : null}
    </section>
  );
}
