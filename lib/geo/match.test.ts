import { describe, expect, test } from 'vitest';

import { dataset } from '@/lib/data/dataset';

import { countryNames } from './atlas';
import { ATLAS_NAME_ALIASES, marketNameForCountry, matchMarkets } from './match';

describe('marketNameForCountry', () => {
  test('maps the atlas name of the United States to the dataset name', () => {
    expect(marketNameForCountry('United States of America')).toBe('United States');
  });

  test('keeps a name that needs no alias', () => {
    expect(marketNameForCountry('Germany')).toBe('Germany');
  });

  test('every alias points from a real atlas country', () => {
    for (const atlasName of Object.keys(ATLAS_NAME_ALIASES)) {
      expect(countryNames).toContain(atlasName);
    }
  });
});

describe('matchMarkets', () => {
  test('matches every dataset market to a country in the atlas', () => {
    const { marketByCountry, unmatched } = matchMarkets(countryNames, dataset.markets);
    expect(unmatched).toEqual([]);
    expect(marketByCountry.size).toBe(dataset.markets.length);
    expect(marketByCountry.get('United States of America')?.id).toBe('us');
  });

  test('reports a market the atlas does not know', () => {
    const atlantis = { id: 'at', name: 'Atlantis' };
    const { unmatched } = matchMarkets(countryNames, [atlantis]);
    expect(unmatched).toEqual([atlantis]);
  });

  test('leaves out Antarctica', () => {
    expect(countryNames).not.toContain('Antarctica');
  });
});
