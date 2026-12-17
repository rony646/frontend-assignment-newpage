import { describe, expect, it } from 'vitest';

import { dataset } from '@/lib/data/dataset';
import { parseUrlState, type UrlState } from '@/lib/url/url-state';

import {
  activeFilters,
  breadcrumb,
  compareCandidates,
  marketsInRegion,
  scopeName,
} from './selection';

function stateFor(query: string): UrlState {
  return parseUrlState(new URLSearchParams(query), dataset);
}

describe('marketsInRegion', () => {
  it('lists every market at the portfolio level', () => {
    expect(marketsInRegion(dataset, null)).toHaveLength(dataset.markets.length);
  });

  it('keeps only the markets of the region', () => {
    expect(marketsInRegion(dataset, 'latam').map((market) => market.id)).toEqual(['br', 'mx']);
  });
});

describe('compareCandidates', () => {
  it('leaves out the selected market and markets already compared', () => {
    const ids = compareCandidates(stateFor('market=de&compare=it'), dataset).map((m) => m.id);
    expect(ids).not.toContain('de');
    expect(ids).not.toContain('it');
    expect(ids).toContain('br');
  });
});

describe('activeFilters', () => {
  it('is empty for the default scope', () => {
    expect(activeFilters(stateFor(''), dataset)).toEqual([]);
  });

  it('names each active filter', () => {
    expect(
      activeFilters(stateFor('market=de&product=veltrix&period=2026-03&compare=it'), dataset),
    ).toEqual([
      { kind: 'region', id: 'eu', label: 'Region: Europe' },
      { kind: 'market', id: 'de', label: 'Market: Germany' },
      { kind: 'product', id: 'veltrix', label: 'Product: Veltrix' },
      { kind: 'period', id: '2026-03', label: 'Period: Mar 2026' },
      { kind: 'compare', id: 'it', label: 'Compare: Italy' },
    ]);
  });
});

describe('breadcrumb', () => {
  it('starts at the portfolio', () => {
    expect(breadcrumb(stateFor(''), dataset).map((crumb) => crumb.label)).toEqual(['Portfolio']);
  });

  it('follows the drill down to the market', () => {
    expect(breadcrumb(stateFor('market=de'), dataset).map((crumb) => crumb.label)).toEqual([
      'Portfolio',
      'Europe',
      'Germany',
    ]);
  });
});

describe('scopeName', () => {
  it('names the portfolio when nothing is selected', () => {
    expect(scopeName(stateFor(''), dataset)).toBe('Portfolio');
  });

  it('names the deepest drill level and the product', () => {
    expect(scopeName(stateFor('region=eu'), dataset)).toBe('Europe');
    expect(scopeName(stateFor('market=de&product=veltrix'), dataset)).toBe('Germany, Veltrix');
  });
});
