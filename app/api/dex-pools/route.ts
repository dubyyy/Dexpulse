import { NextResponse } from 'next/server';
import { FALLBACK_DEX_POOLS } from '@/lib/demo-data';
import type { DexPool } from '@/lib/types';

let poolCache: { pools: DexPool[]; ts: number } | null = null;
const CACHE_TTL_MS = 120_000;

const ALLOWED_PROTOCOLS = new Set([
  'uniswap-v3',
  'aerodrome-slipstream',
  'aerodrome-v1',
  'curve-dex',
  'sushiswap',
  'camelot-v3',
  'balancer-v2',
  'aave-v3',
]);

const ALLOWED_CHAINS = new Set(['Ethereum', 'Base', 'Arbitrum', 'Optimism', 'Polygon']);

interface LlamaPoolRow {
  pool: string;
  project: string;
  chain: string;
  symbol: string;
  tvlUsd: number;
  apy?: number;
  apyBase?: number;
  apyReward?: number;
  volumeUsd1d?: number;
  ilRisk?: string;
}

export async function GET() {
  if (poolCache && Date.now() - poolCache.ts < CACHE_TTL_MS) {
    return NextResponse.json({ pools: poolCache.pools, cached: true });
  }

  try {
    const res = await fetch('https://yields.llama.fi/pools', {
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) throw new Error(`DefiLlama status ${res.status}`);

    const json = (await res.json()) as { data?: LlamaPoolRow[] };
    const rows = json.data ?? [];

    const filtered: DexPool[] = rows
      .filter(
        (p) =>
          ALLOWED_PROTOCOLS.has(p.project) &&
          ALLOWED_CHAINS.has(p.chain) &&
          p.tvlUsd >= 1_000_000 &&
          (p.apy ?? 0) > 0 &&
          (p.apy ?? 0) < 500
      )
      .sort((a, b) => b.tvlUsd - a.tvlUsd)
      .slice(0, 40)
      .map((p) => ({
        poolId: p.pool,
        protocol: p.project,
        chain: p.chain,
        symbol: p.symbol,
        tvlUsd: p.tvlUsd,
        apy: Number((p.apy ?? 0).toFixed(2)),
        apyBase: Number((p.apyBase ?? 0).toFixed(2)),
        apyReward: Number((p.apyReward ?? 0).toFixed(2)),
        volumeUsd24h: p.volumeUsd1d,
        ilRisk: p.ilRisk,
      }));

    if (filtered.length === 0) throw new Error('No matching pools');
    poolCache = { pools: filtered, ts: Date.now() };
    return NextResponse.json({ pools: filtered, cached: false });
  } catch {
    return NextResponse.json({
      pools: poolCache?.pools ?? FALLBACK_DEX_POOLS,
      fallback: true,
    });
  }
}
