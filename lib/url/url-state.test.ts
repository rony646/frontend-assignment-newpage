import { describe, expect, it } from 'vitest';

import {
  parseUrlState,
  serializeUrlState,
  toSearchParams,
  type UrlCatalog,
  type UrlState,
} from './url-state';

const LATEST_PERIOD = '2026-05';
const EARLIER_PERIOD = '2026-03';

const kpis: UrlCatalog['markets'][number]['kpis'] = {
  revenue: 0,
  growthPct: 0,
  sharePct: 0,
  forecastAttainmentPct: 0,
  status: 'on_track',
  anomalies: [],
};

function market(id: string, regionId: string) {
  return { id, name: id, iso3: id, iso2: id, regionId, kpis };
}

const catalog: UrlCatalog = {
  meta: {
    currency: 'USD',
    periods: [EARLIER_PERIOD, '2026-04', LATEST_PERIOD],
    latestPeriod: LATEST_PERIOD,
    generatedAt: '2026-06-09',
  },
  regions: [
    { id: 'eu', name: 'Europe' },
    { id: 'apac', name: 'APAC' },
  ],
  products: [{ id: 'veltrix', name: 'Veltrix' }],
  markets: [market('de', 'eu'), market('it', 'eu'), market('jp', 'apac')],
};

const portfolio: UrlState = {
  regionId: null,
  marketId: null,
  productId: null,
  period: LATEST_PERIOD,
  compare: [],
  view: 'analyst',
  mapKpi: 'revenue',
  sortKey: 'revenue',
  sortDirection: 'desc',
  comparison: 'prior-year',
  attention: false,
};

function parse(query: string): UrlState {
  return parseUrlState(new URLSearchParams(query), catalog);
}

describe('parseUrlState', () => {
  it('returns the portfolio level for an empty URL', () => {
    expect(parse('')).toEqual(portfolio);
  });

  it('reads a fully specified URL', () => {
    expect(
      parse('market=de&product=veltrix&period=2026-03&compare=it,jp&view=executive&kpi=growthPct'),
    ).toEqual({
      regionId: 'eu',
      marketId: 'de',
      productId: 'veltrix',
      period: EARLIER_PERIOD,
      compare: ['it', 'jp'],
      view: 'executive',
      mapKpi: 'growthPct',
      sortKey: 'revenue',
      sortDirection: 'desc',
      comparison: 'prior-year',
      attention: false,
    });
  });

  it('falls back to the region when the market id is unknown', () => {
    expect(parse('region=eu&market=atlantis')).toEqual({ ...portfolio, regionId: 'eu' });
  });

  it('takes the region from the market when they disagree', () => {
    expect(parse('region=apac&market=de')).toMatchObject({ regionId: 'eu', marketId: 'de' });
  });

  it('uses the latest period when the period is out of range', () => {
    expect(parse('period=2019-01').period).toBe(LATEST_PERIOD);
  });

  it('reads the markets table sort', () => {
    expect(parse('sort=growth&dir=asc')).toMatchObject({ sortKey: 'growth', sortDirection: 'asc' });
  });

  it('reads the comparison period and the attention filter', () => {
    expect(parse('vs=prior-month&attention=1')).toMatchObject({
      comparison: 'prior-month',
      attention: true,
    });
  });

  it('drops unknown ids, duplicates and unknown enum values', () => {
    expect(
      parse(
        'region=mars&product=nope&compare=jp,xx,jp,de&view=boss&kpi=units&sort=size&dir=up&vs=decade&attention=yes',
      ),
    ).toEqual({
      ...portfolio,
      compare: ['de', 'jp'],
    });
  });
});

describe('serializeUrlState', () => {
  it('writes nothing for the portfolio level', () => {
    expect(serializeUrlState(portfolio, catalog).toString()).toBe('');
  });

  it('round-trips a selection through the URL', () => {
    const state = parse(
      'market=jp&period=2026-04&compare=de&view=executive&kpi=sharePct&sort=market&dir=asc&vs=prior-month&attention=1',
    );
    const query = serializeUrlState(state, catalog).toString();
    expect(parse(query)).toEqual(state);
  });
});

describe('toSearchParams', () => {
  it('keeps the first value of a repeated param and skips missing ones', () => {
    const params = toSearchParams({ market: ['de', 'it'], period: '2026-03', view: undefined });
    expect(params.toString()).toBe('market=de&period=2026-03');
  });
});
