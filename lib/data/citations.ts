import { formatPeriod } from '@/lib/format/period';
import type { Citation } from '@/lib/schemas/stream';
import type { UrlCatalog, UrlState } from '@/lib/url/url-state';

export type CitationTarget = Partial<
  Pick<UrlState, 'regionId' | 'marketId' | 'productId' | 'period'>
>;

export type ResolvedCitation = {
  status: 'resolved';
  code: string;
  name: string;
  hint: string | null;
  mentions: string[];
  target: CitationTarget;
};

export type UnresolvedCitation = {
  status: 'unresolved';
  code: string;
  name: string;
  hint: string | null;
  reason: string;
};

export type CitationResult = ResolvedCitation | UnresolvedCitation;

export type CitedSentence = {
  text: string;
  citations: CitationResult[];
};

export const UNRESOLVED_CODE = 'Unresolved';

const PART_SEPARATOR = ' · ';
const SENTENCE_PATTERN = /[\s\S]*?(?:[.!?]+(?=\s|$)|$)\s*/g;

type Place = {
  code: string;
  name: string;
  mentions: string[];
  target: CitationTarget;
};

class UnresolvedError extends Error {}

function lookup<T extends { id: string }>(entries: readonly T[], id: string, kind: string): T {
  const entry = entries.find((candidate) => candidate.id === id);
  if (!entry) {
    throw new UnresolvedError(`Unknown ${kind} id "${id}"`);
  }
  return entry;
}

function resolvePlace(citation: Citation, catalog: UrlCatalog): Place | null {
  if (citation.marketId) {
    const market = lookup(catalog.markets, citation.marketId, 'market');
    const region = lookup(catalog.regions, market.regionId, 'region');
    if (citation.regionId && citation.regionId !== region.id) {
      throw new UnresolvedError(`Market "${market.id}" is not in region "${citation.regionId}"`);
    }
    return {
      code: market.iso2,
      name: `${market.name}, ${region.name}`,
      mentions: [market.name],
      target: { regionId: region.id, marketId: market.id },
    };
  }
  if (citation.regionId) {
    const region = lookup(catalog.regions, citation.regionId, 'region');
    return {
      code: region.id.toUpperCase(),
      name: region.name,
      mentions: [region.name],
      target: { regionId: region.id, marketId: null },
    };
  }
  return null;
}

function resolvePeriod(citation: Citation, catalog: UrlCatalog): string | null {
  if (!citation.period) {
    return null;
  }
  if (!catalog.meta.periods.includes(citation.period)) {
    throw new UnresolvedError(`Period ${citation.period} is outside the dataset`);
  }
  return citation.period;
}

function resolveParts(citation: Citation, catalog: UrlCatalog): ResolvedCitation {
  const place = resolvePlace(citation, catalog);
  const product = citation.productId
    ? lookup(catalog.products, citation.productId, 'product')
    : null;
  const period = resolvePeriod(citation, catalog);
  if (!place && !product && !period) {
    throw new UnresolvedError('Cites no market, region, product or period');
  }
  const periodLabel = period ? formatPeriod(period) : null;
  const target: CitationTarget = {
    ...place?.target,
    ...(place || product ? { productId: product?.id ?? null } : {}),
    ...(period ? { period } : {}),
  };
  return {
    status: 'resolved',
    code: [place?.code, product?.name, periodLabel].filter(Boolean).join(PART_SEPARATOR),
    name: [place?.name, product?.name, periodLabel].filter(Boolean).join(PART_SEPARATOR),
    hint: citation.label ?? null,
    mentions: place?.mentions ?? [],
    target,
  };
}

function rawIds(citation: Citation): string {
  return [citation.marketId, citation.regionId, citation.productId, citation.period]
    .filter(Boolean)
    .join(PART_SEPARATOR);
}

export function resolveCitation(citation: Citation, catalog: UrlCatalog): CitationResult {
  try {
    return resolveParts(citation, catalog);
  } catch (error) {
    if (!(error instanceof UnresolvedError)) {
      throw error;
    }
    return {
      status: 'unresolved',
      code: UNRESOLVED_CODE,
      name: rawIds(citation) || UNRESOLVED_CODE,
      hint: citation.label ?? null,
      reason: error.message,
    };
  }
}

export function resolveCitations(citations: Citation[], catalog: UrlCatalog): CitationResult[] {
  return citations.map((citation) => resolveCitation(citation, catalog));
}

function splitSentences(text: string): string[] {
  return (text.match(SENTENCE_PATTERN) ?? []).filter((sentence) => sentence.length > 0);
}

function sentenceIndexFor(citation: CitationResult, sentences: string[]): number {
  const mentions = citation.status === 'resolved' ? citation.mentions : [];
  const index = sentences.findIndex((sentence) =>
    mentions.some((mention) => sentence.includes(mention)),
  );
  return index === -1 ? sentences.length - 1 : index;
}

export function placeCitations(text: string, citations: CitationResult[]): CitedSentence[] {
  const sentences = splitSentences(text);
  const placed: CitedSentence[] = sentences.map((sentence) => ({ text: sentence, citations: [] }));
  for (const citation of citations) {
    placed[sentenceIndexFor(citation, sentences)]?.citations.push(citation);
  }
  return placed;
}
