'use client';

import { useEffect, useMemo, type KeyboardEvent } from 'react';
import { ComposableMap, Geographies, Geography, type GeographyProps } from 'react-simple-maps';

import type { MarketMapRow } from '@/lib/data/map';
import { countries, countryNames, mapProjection } from '@/lib/geo/atlas';
import { MAP_SIZE } from '@/lib/geo/map-size';
import { matchMarkets } from '@/lib/geo/match';
import { useStatusOf } from '@/lib/thresholds/use-thresholds';
import { attainmentColor } from '@/lib/theme/tokens';

import { marketLabel } from './labels';

type ChoroplethMapProps = {
  rows: readonly MarketMapRow[];
  selectedMarketId: string | null;
  onSelect: (marketId: string) => void;
  labelledBy: string;
  describedBy: string;
};

type MapFeature = GeographyProps['geography'];

const projection = mapProjection();

const SHOW_DEV_WARNINGS = process.env.NODE_ENV !== 'production';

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
  rows,
  selectedMarketId,
  onSelect,
  labelledBy,
  describedBy,
}: ChoroplethMapProps) {
  const statusOf = useStatusOf();
  const { marketByCountry: rowByCountry, unmatched } = useMemo(
    () => matchMarkets(countryNames, rows),
    [rows],
  );
  const unmatchedNames = unmatched.map((row) => row.name).join(', ');

  useEffect(() => {
    if (SHOW_DEV_WARNINGS && unmatchedNames) {
      console.warn(`Markets missing from the map atlas: ${unmatchedNames}`);
    }
  }, [unmatchedNames]);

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
    <>
      {SHOW_DEV_WARNINGS && unmatchedNames ? (
        <p
          role="alert"
          className="rounded-small border border-off-track px-3 py-2 text-label text-off-track"
        >
          Not on the map, no atlas country matches: {unmatchedNames}
        </p>
      ) : null}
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
    </>
  );
}
