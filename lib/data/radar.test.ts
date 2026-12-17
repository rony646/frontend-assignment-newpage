import { describe, expect, it } from 'vitest';

import { dataset } from './dataset';
import { radarComparison, radarDomain, type RadarComparison } from './radar';

const LATEST = dataset.meta.latestPeriod;
const PERCENT_PRECISION = 1;
const GERMANY = { regionId: 'eu', marketId: 'de' };
const PORTFOLIO_INPUT = { regionId: null, marketId: null, compare: [] };

const GERMANY_VELTRIX_PCT = 92.7;
const ITALY_VELTRIX_PCT = 94.8;
const GERMANY_NUVORA_PCT = 91.1;
const ITALY_NUVORA_PCT = 91.7;

const EXTRA_COMPARED = ['br', 'jp'];

const LOW_VALUE = 91.1;
const MID_VALUE = 93.4;
const HIGH_VALUE = 94.8;
const DOMAIN_LOW = 90;
const DOMAIN_HIGH = 100;

function pointFor(radar: RadarComparison, productId: string) {
  return radar.points.find((point) => point.productId === productId);
}

describe('radarComparison', () => {
  it('pins Germany against Italy for the latest month', () => {
    const radar = radarComparison(dataset, { ...GERMANY, compare: ['it'] }, LATEST);

    expect(radar.series).toEqual([
      { key: 'scope', label: 'Germany' },
      { key: 'comparison', label: 'Italy' },
    ]);
    expect(radar.omittedComparisons).toBe(0);
    expect(radar.points.map((point) => point.product)).toEqual(
      dataset.products.map((product) => product.name),
    );
    expect(pointFor(radar, 'veltrix')?.scope).toBeCloseTo(GERMANY_VELTRIX_PCT, PERCENT_PRECISION);
    expect(pointFor(radar, 'veltrix')?.comparison).toBeCloseTo(
      ITALY_VELTRIX_PCT,
      PERCENT_PRECISION,
    );
    expect(pointFor(radar, 'nuvora')?.scope).toBeCloseTo(GERMANY_NUVORA_PCT, PERCENT_PRECISION);
    expect(pointFor(radar, 'nuvora')?.comparison).toBeCloseTo(ITALY_NUVORA_PCT, PERCENT_PRECISION);
  });

  it('draws one shape for the portfolio when nothing is compared', () => {
    const radar = radarComparison(dataset, PORTFOLIO_INPUT, LATEST);

    expect(radar.series).toEqual([{ key: 'scope', label: 'Portfolio' }]);
    expect(radar.points.every((point) => point.comparison === undefined)).toBe(true);
  });

  it('labels a region scope with the region name', () => {
    const radar = radarComparison(dataset, { ...PORTFOLIO_INPUT, regionId: 'eu' }, LATEST);

    expect(radar.series.map((entry) => entry.label)).toEqual(['Europe']);
  });

  it('overlays only the first compared market and counts the rest', () => {
    const radar = radarComparison(
      dataset,
      { ...GERMANY, compare: ['it', ...EXTRA_COMPARED] },
      LATEST,
    );

    expect(radar.series.map((entry) => entry.label)).toEqual(['Germany', 'Italy']);
    expect(radar.omittedComparisons).toBe(EXTRA_COMPARED.length);
  });
});

describe('radarDomain', () => {
  it('rounds out to steps of five and always keeps the 100% target', () => {
    expect(
      radarDomain([
        { productId: 'a', product: 'A', scope: LOW_VALUE, comparison: HIGH_VALUE },
        { productId: 'b', product: 'B', scope: MID_VALUE },
      ]),
    ).toEqual([DOMAIN_LOW, DOMAIN_HIGH]);
  });
});
