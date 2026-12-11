import { NextRequest, NextResponse } from 'next/server';
import { formatUnits } from 'viem';
import {
  CHAIN_LIST,
  MAINNET_CHAINS,
  SUPPORTED_CHAINS,
  isValidEvmAddress,
} from '@/lib/chains';
import {
  KNOWN_BLUECHIP_SYMBOLS,
  KNOWN_DEFI_SYMBOLS,
  KNOWN_STABLECOIN_SYMBOLS,
  SYMBOL_TO_COINGECKO_ID,
} from '@/lib/demo-data';
import type {
  ChainBreakdown,
  ChainKey,
  PortfolioSummary,
  TokenCategory,
  TokenHolding,
} from '@/lib/types';

interface AlchemyTokenBalance {
  contractAddress: string;
  tokenBalance: string | null;
}

interface AlchemyTokenMetadata {
  name?: string | null;
  symbol?: string | null;
  decimals?: number | null;
  logo?: string | null;
}

interface LlamaCoinPrice {
  price: number;
  symbol?: string;
  confidence?: number;
}

function classifyToken(symbol: string, isNative: boolean): TokenCategory {
  if (isNative) return 'native';
  const upper = symbol.toUpperCase();
  if (KNOWN_STABLECOIN_SYMBOLS.has(symbol) || KNOWN_STABLECOIN_SYMBOLS.has(upper)) {
    return 'stablecoin';
  }
  if (KNOWN_BLUECHIP_SYMBOLS.has(symbol) || KNOWN_BLUECHIP_SYMBOLS.has(upper)) {
    return 'bluechip';
  }
  if (KNOWN_DEFI_SYMBOLS.has(symbol) || KNOWN_DEFI_SYMBOLS.has(upper)) {
    return 'defi';
  }
  return 'other';
}

function llamaChainPrefix(chain: ChainKey): string | null {
  switch (chain) {
    case 'ethereum':
      return 'ethereum';
    case 'base':
      return 'base';
    case 'arbitrum':
      return 'arbitrum';
    case 'optimism':
      return 'optimism';
    case 'polygon':
      return 'polygon';
    default:
      return null;
  }
}

async function rpcCall<T>(url: string, method: string, params: unknown[]): Promise<T | null> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: T; error?: unknown };
    if (json.error || json.result === undefined) return null;
    return json.result;
  } catch {
    return null;
  }
}

async function fetchChainHoldings(
  address: string,
  chainKey: ChainKey,
  alchemyApiKey?: string
): Promise<{ holdings: TokenHolding[]; warning?: string }> {
  const chain = SUPPORTED_CHAINS[chainKey];
  if (!chain) return { holdings: [] };

  const rpcUrl =
    chain.alchemySubdomain && alchemyApiKey
      ? `https://${chain.alchemySubdomain}.g.alchemy.com/v2/${alchemyApiKey}`
      : chain.rpcUrl;

  const holdings: TokenHolding[] = [];

  // 1. Fetch native balance
  const nativeHex = await rpcCall<string>(rpcUrl, 'eth_getBalance', [address, 'latest']);
  if (nativeHex) {
    try {
      const nativeBal = parseFloat(formatUnits(BigInt(nativeHex), 18));
      if (nativeBal > 0 || chainKey === 'ethereum') {
        holdings.push({
          id: `${chainKey}:native`,
          chain: chainKey,
          contractAddress: 'native',
          name: chain.symbol === 'POL' ? 'Polygon' : 'Ethereum',
          symbol: chain.symbol,
          decimals: 18,
          balance: nativeBal,
          priceUsd: 0,
          change24h: 0,
          valueUsd: 0,
          weightPct: 0,
          category: 'native',
          logo:
            chain.symbol === 'POL'
              ? 'https://assets.coingecko.com/coins/images/4713/small/polygon.png'
              : 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
        });
      }
    } catch {
      // ignore malformed hex
    }
  }

  // 2. Fetch ERC-20 token balances via Alchemy if supported
  if (!chain.alchemySubdomain || !alchemyApiKey) {
    return { holdings };
  }

  const tokenResult = await rpcCall<{ tokenBalances?: AlchemyTokenBalance[] }>(
    rpcUrl,
    'alchemy_getTokenBalances',
    [address, 'erc20']
  );

  if (!tokenResult?.tokenBalances) {
    return {
      holdings,
      warning: `Could not load ERC-20 tokens for ${chain.shortName}`,
    };
  }

  const nonZero = tokenResult.tokenBalances
    .filter((tb) => {
      if (!tb.contractAddress || !tb.tokenBalance) return false;
      try {
        return BigInt(tb.tokenBalance) > BigInt(0);
      } catch {
        return false;
      }
    })
    .slice(0, 35);

  const metadataList = await Promise.all(
    nonZero.map(async (tb) => {
      const meta = await rpcCall<AlchemyTokenMetadata>(rpcUrl, 'alchemy_getTokenMetadata', [
        tb.contractAddress,
      ]);
      return { tb, meta };
    })
  );

  for (const { tb, meta } of metadataList) {
    if (!meta || !meta.symbol) continue;
    const symbol = meta.symbol.trim();
    const name = (meta.name ?? symbol).trim();
    // Skip obvious spam URL tokens
    if (name.includes('http') || symbol.includes('http') || symbol.length > 18) continue;

    const decimals = typeof meta.decimals === 'number' ? meta.decimals : 18;
    let balance = 0;
    try {
      balance = parseFloat(formatUnits(BigInt(tb.tokenBalance!), decimals));
    } catch {
      continue;
    }
    if (!Number.isFinite(balance) || balance <= 0) continue;

    holdings.push({
      id: `${chainKey}:${tb.contractAddress.toLowerCase()}`,
      chain: chainKey,
      contractAddress: tb.contractAddress.toLowerCase(),
      name,
      symbol,
      decimals,
      balance,
      priceUsd: 0,
      change24h: 0,
      valueUsd: 0,
      weightPct: 0,
      category: classifyToken(symbol, false),
      logo: meta.logo ?? undefined,
    });
  }

  return { holdings };
}

async function enrichPrices(holdings: TokenHolding[]): Promise<void> {
  if (holdings.length === 0) return;

  const llamaKeys = new Set<string>();
  const coingeckoIds = new Set<string>(['ethereum', 'matic-network']);

  for (const token of holdings) {
    if (token.contractAddress === 'native') {
      const cgId = SUPPORTED_CHAINS[token.chain].nativeCoingeckoId;
      coingeckoIds.add(cgId);
      llamaKeys.add(`coingecko:${cgId}`);
    } else {
      const prefix = llamaChainPrefix(token.chain);
      if (prefix) {
        llamaKeys.add(`${prefix}:${token.contractAddress}`);
      }
      const cgId = SYMBOL_TO_COINGECKO_ID[token.symbol.toUpperCase()];
      if (cgId) coingeckoIds.add(cgId);
    }
  }

  const llamaPrices: Record<string, LlamaCoinPrice> = {};
  const llamaChanges: Record<string, number> = {};
  const cgPrices: Record<string, { usd?: number; usd_24h_change?: number }> = {};

  const keyArr = Array.from(llamaKeys);
  // Batch in chunks of 45 for DefiLlama
  const chunks: string[][] = [];
  for (let i = 0; i < keyArr.length; i += 45) {
    chunks.push(keyArr.slice(i, i + 45));
  }

  await Promise.all([
    ...chunks.map(async (chunk) => {
      const joined = chunk.join(',');
      try {
        const [priceRes, pctRes] = await Promise.all([
          fetch(`https://coins.llama.fi/prices/current/${joined}`, {
            signal: AbortSignal.timeout(7000),
          }),
          fetch(`https://coins.llama.fi/percentage/${joined}`, {
            signal: AbortSignal.timeout(7000),
          }),
        ]);
        if (priceRes.ok) {
          const data = (await priceRes.json()) as { coins?: Record<string, LlamaCoinPrice> };
          if (data.coins) Object.assign(llamaPrices, data.coins);
        }
        if (pctRes.ok) {
          const data = (await pctRes.json()) as { coins?: Record<string, number> };
          if (data.coins) Object.assign(llamaChanges, data.coins);
        }
      } catch {
        // continue with fallback
      }
    }),
    (async () => {
      try {
        const ids = Array.from(coingeckoIds).slice(0, 40).join(',');
        const res = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`,
          { signal: AbortSignal.timeout(7000) }
        );
        if (res.ok) {
          const data = (await res.json()) as Record<
            string,
            { usd?: number; usd_24h_change?: number }
          >;
          Object.assign(cgPrices, data);
        }
      } catch {
        // ignore rate-limit
      }
    })(),
  ]);

  for (const token of holdings) {
    if (token.contractAddress === 'native') {
      const cgId = SUPPORTED_CHAINS[token.chain].nativeCoingeckoId;
      const llamaKey = `coingecko:${cgId}`;
      const price = llamaPrices[llamaKey]?.price ?? cgPrices[cgId]?.usd ?? 0;
      const change = llamaChanges[llamaKey] ?? cgPrices[cgId]?.usd_24h_change ?? 0;
      token.priceUsd = price;
      token.change24h = change;
      token.valueUsd = token.balance * price;
      continue;
    }

    const prefix = llamaChainPrefix(token.chain);
    const llamaKey = prefix ? `${prefix}:${token.contractAddress}` : '';
    const cgId = SYMBOL_TO_COINGECKO_ID[token.symbol.toUpperCase()];

    let price = llamaKey ? llamaPrices[llamaKey]?.price ?? 0 : 0;
    let change = llamaKey ? llamaChanges[llamaKey] ?? 0 : 0;

    if (!price && cgId && cgPrices[cgId]?.usd) {
      price = cgPrices[cgId].usd!;
    }
    if (!change && cgId && cgPrices[cgId]?.usd_24h_change !== undefined) {
      change = cgPrices[cgId].usd_24h_change!;
    }
    if (!price && token.category === 'stablecoin') {
      price = 1.0;
    }

    token.priceUsd = price;
    token.change24h = change;
    token.valueUsd = token.balance * price;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { address?: string; chains?: ChainKey[] };
    const address = body.address?.trim();

    if (!address || !isValidEvmAddress(address)) {
      return NextResponse.json({ error: 'Valid EVM address (0x...) is required' }, { status: 400 });
    }

    const requestedChains: ChainKey[] =
      Array.isArray(body.chains) && body.chains.length > 0
        ? body.chains.filter((c) => Boolean(SUPPORTED_CHAINS[c]))
        : [...MAINNET_CHAINS, 'zksync-sepolia'];

    const alchemyApiKey = process.env.ALCHEMY_API_KEY || process.env.NEXT_PUBLIC_ALCHEMY_API_KEY;
    const warnings: string[] = [];

    const results = await Promise.all(
      requestedChains.map((chainKey) => fetchChainHoldings(address, chainKey, alchemyApiKey))
    );

    const allHoldings: TokenHolding[] = [];
    for (const r of results) {
      allHoldings.push(...r.holdings);
      if (r.warning) warnings.push(r.warning);
    }

    await enrichPrices(allHoldings);

    // Filter testnet native value from USD totals if needed, or keep clearly marked
    const mainnetTokens = allHoldings.filter((t) => !SUPPORTED_CHAINS[t.chain].isTestnet);
    const totalValueUsd = mainnetTokens.reduce((sum, t) => sum + t.valueUsd, 0);

    const change24hUsd = mainnetTokens.reduce((sum, t) => {
      if (t.valueUsd <= 0) return sum;
      const denom = 1 + t.change24h / 100;
      const prev = denom > 0 ? t.valueUsd / denom : t.valueUsd;
      return sum + (t.valueUsd - prev);
    }, 0);

    const prevTotal = totalValueUsd - change24hUsd;
    const change24hPct = prevTotal > 0 ? (change24hUsd / prevTotal) * 100 : 0;

    for (const token of allHoldings) {
      const isTestnet = SUPPORTED_CHAINS[token.chain].isTestnet;
      token.weightPct = !isTestnet && totalValueUsd > 0 ? (token.valueUsd / totalValueUsd) * 100 : 0;
    }

    allHoldings.sort((a, b) => {
      if (b.valueUsd !== a.valueUsd) return b.valueUsd - a.valueUsd;
      return b.balance - a.balance;
    });

    const nativeEthTokens = mainnetTokens.filter((t) => t.symbol === 'ETH' && t.contractAddress === 'native');
    const nativeEthBalance = nativeEthTokens.reduce((s, t) => s + t.balance, 0);
    const nativeEthValueUsd = nativeEthTokens.reduce((s, t) => s + t.valueUsd, 0);

    const stablecoins = mainnetTokens.filter((t) => t.category === 'stablecoin' && t.balance > 0);
    const stablecoinValueUsd = stablecoins.reduce((s, t) => s + t.valueUsd, 0);

    const chainBreakdown: ChainBreakdown[] = CHAIN_LIST.filter((c) => requestedChains.includes(c.key))
      .map((chain) => {
        const chainTokens = allHoldings.filter((t) => t.chain === chain.key);
        const valueUsd = chain.isTestnet
          ? 0
          : chainTokens.reduce((sum, t) => sum + t.valueUsd, 0);
        return {
          chain: chain.key,
          name: chain.shortName,
          valueUsd,
          pct: totalValueUsd > 0 ? (valueUsd / totalValueUsd) * 100 : 0,
          tokenCount: chainTokens.filter((t) => t.balance > 0).length,
          color: chain.color,
        };
      })
      .filter((cb) => cb.tokenCount > 0 || cb.valueUsd > 0)
      .sort((a, b) => b.valueUsd - a.valueUsd);

    const summary: PortfolioSummary = {
      address,
      totalValueUsd,
      change24hUsd,
      change24hPct,
      nativeEthBalance,
      nativeEthValueUsd,
      tokenCount: allHoldings.filter((t) => t.balance > 0).length,
      stablecoinValueUsd,
      stablecoinPct: totalValueUsd > 0 ? (stablecoinValueUsd / totalValueUsd) * 100 : 0,
      topHoldings: mainnetTokens.filter((t) => t.balance > 0).slice(0, 6),
      stablecoins,
      tokens: allHoldings.filter((t) => t.balance > 0),
      chainBreakdown,
      fetchedAt: new Date().toISOString(),
      isDemo: false,
      warnings: warnings.length > 0 ? warnings : undefined,
    };

    return NextResponse.json(summary);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load portfolio';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
