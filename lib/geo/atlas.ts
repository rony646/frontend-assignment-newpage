import { geoNaturalEarth1, type GeoProjection } from 'd3-geo';
import type { FeatureCollection, Geometry } from 'geojson';
import { feature } from 'topojson-client';
import rawAtlas from 'world-atlas/countries-110m.json';

import { worldAtlasSchema } from '@/lib/schemas/atlas';

export type CountryFeatures = FeatureCollection<Geometry, { name: string }>;

export const MAP_SIZE = { width: 800, height: 400 } as const;

const EXCLUDED_COUNTRIES = new Set(['Antarctica']);

const atlas = worldAtlasSchema.parse(rawAtlas);
const allCountries = feature(atlas, atlas.objects.countries);

export const countries: CountryFeatures = {
  type: 'FeatureCollection',
  features: allCountries.features.filter(
    (country) => !EXCLUDED_COUNTRIES.has(country.properties.name),
  ),
};

export const countryNames: readonly string[] = countries.features.map(
  (country) => country.properties.name,
);

export function mapProjection(): GeoProjection {
  return geoNaturalEarth1().fitSize([MAP_SIZE.width, MAP_SIZE.height], countries);
}
