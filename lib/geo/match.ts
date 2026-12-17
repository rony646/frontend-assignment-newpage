type Named = { id: string; name: string };

export const ATLAS_NAME_ALIASES: Readonly<Record<string, string>> = {
  'United States of America': 'United States',
};

export type MarketMatch<Market extends Named> = {
  marketByCountry: ReadonlyMap<string, Market>;
  unmatched: Market[];
};

export function marketNameForCountry(countryName: string): string {
  return ATLAS_NAME_ALIASES[countryName] ?? countryName;
}

export function matchMarkets<Market extends Named>(
  countryNames: readonly string[],
  markets: readonly Market[],
): MarketMatch<Market> {
  const marketByName = new Map(markets.map((market) => [market.name, market]));
  const marketByCountry = new Map<string, Market>();
  for (const countryName of countryNames) {
    const market = marketByName.get(marketNameForCountry(countryName));
    if (market) {
      marketByCountry.set(countryName, market);
    }
  }
  const matchedIds = new Set([...marketByCountry.values()].map((market) => market.id));
  return {
    marketByCountry,
    unmatched: markets.filter((market) => !matchedIds.has(market.id)),
  };
}
