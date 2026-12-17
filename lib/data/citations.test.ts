import { describe, expect, it } from 'vitest';

import { dataset } from '@/lib/data/dataset';
import { fixturesFile } from '@/lib/data/fixtures';

import { placeCitations, resolveCitation, resolveCitations, UNRESOLVED_CODE } from './citations';

const fixtureCitations = [fixturesFile.default, ...fixturesFile.fixtures].flatMap(
  (fixture) => fixture.answer.citations,
);

describe('resolveCitation', () => {
  it('resolves a market citation to its market, region and period', () => {
    expect(
      resolveCitation({ marketId: 'de', period: '2026-03', label: 'Germany, March dip' }, dataset),
    ).toEqual({
      status: 'resolved',
      code: 'DE · Mar 2026',
      name: 'Germany, Europe · Mar 2026',
      hint: 'Germany, March dip',
      mentions: ['Germany'],
      target: { regionId: 'eu', marketId: 'de', productId: null, period: '2026-03' },
    });
  });

  it('carries the product of a product citation', () => {
    const result = resolveCitation(
      { marketId: 'de', productId: 'veltrix', period: '2026-03' },
      dataset,
    );
    expect(result).toMatchObject({
      status: 'resolved',
      name: 'Germany, Europe · Veltrix · Mar 2026',
      target: { marketId: 'de', productId: 'veltrix' },
    });
  });

  it('resolves a region citation without a market', () => {
    expect(resolveCitation({ regionId: 'apac', period: '2026-05' }, dataset)).toMatchObject({
      status: 'resolved',
      code: 'APAC · May 2026',
      target: { regionId: 'apac', marketId: null, productId: null, period: '2026-05' },
    });
  });

  it('marks an unknown market id as unresolved', () => {
    expect(resolveCitation({ marketId: 'xx', period: '2026-05', label: 'Nowhere' }, dataset)).toEqual(
      {
        status: 'unresolved',
        code: UNRESOLVED_CODE,
        name: 'xx · 2026-05',
        hint: 'Nowhere',
        reason: 'Unknown market id "xx"',
      },
    );
  });

  it('marks a period outside the dataset as unresolved', () => {
    expect(resolveCitation({ marketId: 'de', period: '2030-01' }, dataset)).toMatchObject({
      status: 'unresolved',
      reason: 'Period 2030-01 is outside the dataset',
    });
  });

  it('marks a market cited under the wrong region as unresolved', () => {
    expect(resolveCitation({ marketId: 'de', regionId: 'apac' }, dataset)).toMatchObject({
      status: 'unresolved',
    });
  });

  it('marks an empty citation as unresolved', () => {
    expect(resolveCitation({ label: 'Somewhere' }, dataset)).toMatchObject({
      status: 'unresolved',
    });
  });

  it('resolves a citation that carries only a period to that period alone', () => {
    expect(resolveCitation({ period: '2026-02' }, dataset)).toEqual({
      status: 'resolved',
      code: 'Feb 2026',
      name: 'Feb 2026',
      hint: null,
      mentions: [],
      target: { period: '2026-02' },
    });
  });

  it('resolves every fixture citation to rows that exist in the series', () => {
    for (const citation of fixtureCitations) {
      expect(resolveCitation(citation, dataset).status).toBe('resolved');
      const rows = dataset.series.filter(
        (row) =>
          row.period === citation.period &&
          (citation.productId === undefined || row.productId === citation.productId) &&
          (citation.marketId === undefined || row.marketId === citation.marketId) &&
          (citation.regionId === undefined ||
            dataset.markets.some(
              (market) => market.id === row.marketId && market.regionId === citation.regionId,
            )),
      );
      expect(rows.length).toBeGreaterThan(0);
    }
  });
});

describe('placeCitations', () => {
  const text =
    'Three markets stand out. Germany is the clearest concern. Italy is under plan, and Brazil stalled. The rest is on plan.';

  it('attaches each citation after the first sentence naming its place', () => {
    const citations = resolveCitations(
      [
        { marketId: 'de', period: '2026-05' },
        { marketId: 'it', period: '2026-05' },
        { marketId: 'br', period: '2026-05' },
      ],
      dataset,
    );
    const placed = placeCitations(text, citations);
    expect(placed.map((sentence) => sentence.citations.map((citation) => citation.code))).toEqual(
      [[], ['DE · May 2026'], ['IT · May 2026', 'BR · May 2026'], []],
    );
    expect(placed.map((sentence) => sentence.text).join('')).toBe(text);
  });

  it('puts citations with no named place after the last sentence', () => {
    const citations = resolveCitations([{ period: '2026-02' }, { marketId: 'xx' }], dataset);
    const placed = placeCitations(text, citations);
    expect(placed.at(-1)?.citations.map((citation) => citation.status)).toEqual([
      'resolved',
      'unresolved',
    ]);
  });

  it('keeps decimals and dates inside one sentence', () => {
    expect(
      placeCitations('Revenue was 1.2M in 2026-03. It recovered.', []).map((s) => s.text),
    ).toEqual(['Revenue was 1.2M in 2026-03. ', 'It recovered.']);
  });
});
