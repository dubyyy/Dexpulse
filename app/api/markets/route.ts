import { NextResponse } from 'next/server';
import { FALLBACK_MARKET_TOKENS } from '@/lib/demo-data';
import type { MarketToken } from '@/lib/types';

let cache: { tokens: MarketToken[]; ts: number } | null = null;
const CACHE_TTL_MS = 60_000;

const MARKET_IDS = [
  'ethereum',
  'wrapped-bitcoin',
  'uniswap',
  'aave',
  'chainlink',
  'aerodrome-finance',
  'arbitrum',
  'optimism',
  'lido-dao',
  'pendle',
  'curve-dao-token',
  'maker',
  'ethena',
  'gmx',
  'usd-coin',
  'tether',
];

const CATEGORY_MAP: Record<string, string> = {
  ethereum: 'Layer 1',
  'wrapped-bitcoin': 'Wrapped',
  uniswap: 'DEX',
  aave: 'Lending',
  chainlink: 'Oracle',
  'aerodrome-finance': 'DEX',
  arbitrum: 'Layer 2',
  optimism: 'Layer 2',
  'lido-dao': 'Liquid Staking',
  pendle: 'Yield',
  'curve-dao-token': 'DEX',
  maker: 'Stablecoin / RWA',
  ethena: 'Yield',
  gmx: 'Perps DEX',
  'usd-coin': 'Stablecoin',
  tether: 'Stablecoin',
};

interface CoinGeckoMarketRow {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  current_price: number;
  price_change_percentage_24h?: number;
  price_change_percentage_7d_in_currency?: number;
  market_cap?: number;
  total_volume?: number;
  sparkline_in_7d?: { price?: number[] };
}

export async function GET() {
  if (cache && Date.now() - cache.ts < CACHE_TTL_MS) {
    return NextResponse.json({ tokens: cache.tokens, cached: true });
  }

  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${MARKET_IDS.join(',')}&order=market_cap_desc&sparkline=true&price_change_percentage=24h,7d`,
      { signal: AbortSignal.timeout(7000) }
    );

    if (!res.ok) throw new Error(`CoinGecko status ${res.status}`);

    const rows = (await res.json()) as CoinGeckoMarketRow[];
    if (!Array.isArray(rows) || rows.length === 0) throw new Error('Empty markets');

    const tokens: MarketToken[] = rows.map((r) => {
      const rawSpark = r.sparkline_in_7d?.price ?? [];
      const sampled =
        rawSpark.length > 16
          ? rawSpark.filter((_, i) => i % Math.ceil(rawSpark.length / 16) === 0)
          : rawSpark;

      return {
        id: r.id,
        symbol: r.symbol.toUpperCase(),
        name: r.name,
        image: r.image,
        priceUsd: r.current_price ?? 0,
        change24h: r.price_change_percentage_24h ?? 0,
        change7d: r.price_change_percentage_7d_in_currency ?? 0,
        marketCap: r.market_cap ?? 0,
        volume24h: r.total_volume ?? 0,
        sparkline: sampled,
        category: CATEGORY_MAP[r.id] ?? 'DeFi',
      };
    });

    cache = { tokens, ts: Date.now() };
    return NextResponse.json({ tokens, cached: false });
  } catch {
    return NextResponse.json({
      tokens: cache?.tokens ?? FALLBACK_MARKET_TOKENS,
      fallback: true,
    });
  }
}
