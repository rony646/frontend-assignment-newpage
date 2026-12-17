'use client';

import type { KeyboardEvent } from 'react';
import { ComposableMap, Geographies, Geography, type GeographyProps } from 'react-simple-maps';

import type { MarketMapRow } from '@/lib/data/map';
import { countries, MAP_SIZE, mapProjection } from '@/lib/geo/atlas';
import { useStatusOf } from '@/lib/thresholds/use-thresholds';
import { attainmentColor } from '@/lib/theme/tokens';

import { marketLabel } from './labels';

type ChoroplethMapProps = {
  rowByCountry: ReadonlyMap<string, MarketMapRow>;
  selectedMarketId: string | null;
  onSelect: (marketId: string) => void;
  labelledBy: string;
  describedBy: string;
};

type MapFeature = GeographyProps['geography'];

const projection = mapProjection();

const ACTIVATION_KEYS = new Set(['Enter', ' ']);

const BORDER_CLASSES = 'stroke-card stroke-[0.6]';
const NEUTRAL_PATH_CLASSES = `${BORDER_CLASSES} fill-not-in-portfolio outline-none`;
const MARKET_PATH_CLASSES =
  'cursor-pointer outline-none hover:stroke-ink hover:stroke-1 focus-visible:stroke-accent focus-visible:stroke-2';
const SELECTED_PATH_CLASSES = 'stroke-accent stroke-2';

function countryName(feature: MapFeature): string {
  const name: unknown = feature.properties?.name;
  return typeof name === 'string' ? name : '';
}

export function ChoroplethMap({
  rowByCountry,
  selectedMarketId,
  onSelect,
  labelledBy,
  describedBy,
}: ChoroplethMapProps) {
  const statusOf = useStatusOf();
  const rowOf = (feature: MapFeature) => rowByCountry.get(countryName(feature));
  const isSelected = (feature: MapFeature) =>
    selectedMarketId !== null && rowOf(feature)?.id === selectedMarketId;
  const selectedLast = (left: MapFeature, right: MapFeature) =>
    Number(isSelected(left)) - Number(isSelected(right));

  const onKeyDown = (marketId: string) => (event: KeyboardEvent<SVGPathElement>) => {
    if (ACTIVATION_KEYS.has(event.key)) {
      event.preventDefault();
      onSelect(marketId);
    }
  };

  return (
    <ComposableMap
      projection={projection}
      width={MAP_SIZE.width}
      height={MAP_SIZE.height}
      role="group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="h-auto w-full"
    >
      <Geographies geography={countries}>
        {({ geographies }) =>
          geographies.toSorted(selectedLast).map((feature) => {
            const row = rowOf(feature);
            if (!row) {
              return (
                <Geography
                  key={feature.rsmKey}
                  geography={feature}
                  tabIndex={-1}
                  aria-hidden
                  className={NEUTRAL_PATH_CLASSES}
                />
              );
            }
            const selected = row.id === selectedMarketId;
            return (
              <Geography
                key={feature.rsmKey}
                geography={feature}
                role="button"
                tabIndex={0}
                aria-label={marketLabel(row, statusOf(row.statusKpi))}
                aria-pressed={selected}
                onClick={() => onSelect(row.id)}
                onKeyDown={onKeyDown(row.id)}
                style={{ fill: attainmentColor(row.attainmentPct) }}
                className={`${MARKET_PATH_CLASSES} ${selected ? SELECTED_PATH_CLASSES : BORDER_CLASSES}`}
              />
            );
          })
        }
      </Geographies>
    </ComposableMap>
  );
}
