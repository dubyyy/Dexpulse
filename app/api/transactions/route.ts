import { NextRequest, NextResponse } from 'next/server';
import { MAINNET_CHAINS, SUPPORTED_CHAINS, isValidEvmAddress } from '@/lib/chains';
import type { ActivityType, ChainKey, WalletActivity } from '@/lib/types';

interface AlchemyTransfer {
  blockNum: string;
  hash: string;
  from: string;
  to: string | null;
  value: number | null;
  asset: string | null;
  category: string;
  metadata?: {
    blockTimestamp?: string;
  };
}

const KNOWN_DEX_ROUTERS: Record<string, string> = {
  '0x3fc91a3afd70395cd496c647d5a6cc9d4b2b7fad': 'Uniswap Universal Router',
  '0xef1c6e67703c7bd7107eed8303fbe6ec2554bf6b': 'Uniswap Universal Router',
  '0x68b3465833fb72a70ecdf485e0e4c7bd8665fc45': 'Uniswap SwapRouter02',
  '0x111111125421ca6dc452d289314280a0f8842a65': '1inch Aggregation Router v6',
  '0x1111111254eeb25477b68fb85ed929f73a960582': '1inch Aggregation Router v5',
  '0xcf77a3ba9a5ca399b7c97c74d54e5b1beb874e43': 'Aerodrome Router',
  '0xdef1c0ded9bec7f1a1670819833240f027b25eff': '0x Exchange Proxy',
};

async function fetchChainTransfers(
  address: string,
  chainKey: ChainKey,
  apiKey: string
): Promise<WalletActivity[]> {
  const chain = SUPPORTED_CHAINS[chainKey];
  if (!chain?.alchemySubdomain) return [];

  const url = `https://${chain.alchemySubdomain}.g.alchemy.com/v2/${apiKey}`;
  const lowerAddr = address.toLowerCase();

  const fetchDirection = async (directionKey: 'fromAddress' | 'toAddress') => {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'alchemy_getAssetTransfers',
          params: [
            {
              fromBlock: '0x0',
              [directionKey]: address,
              category: ['external', 'erc20'],
              withMetadata: true,
              order: 'desc',
              maxCount: '0x10',
            },
          ],
        }),
        signal: AbortSignal.timeout(7000),
      });
      if (!res.ok) return [];
      const data = (await res.json()) as { result?: { transfers?: AlchemyTransfer[] } };
      return data.result?.transfers ?? [];
    } catch {
      return [];
    }
  };

  const [outgoing, incoming] = await Promise.all([
    fetchDirection('fromAddress'),
    fetchDirection('toAddress'),
  ]);

  const txDirectionMap = new Map<string, { hasOut: boolean; hasIn: boolean; assets: Set<string> }>();
  for (const t of [...outgoing, ...incoming]) {
    const entry = txDirectionMap.get(t.hash) ?? {
      hasOut: false,
      hasIn: false,
      assets: new Set<string>(),
    };
    if (t.from.toLowerCase() === lowerAddr) entry.hasOut = true;
    if (t.to?.toLowerCase() === lowerAddr) entry.hasIn = true;
    if (t.asset) entry.assets.add(t.asset);
    txDirectionMap.set(t.hash, entry);
  }

  const combined = [...outgoing, ...incoming];
  const seen = new Set<string>();
  const activities: WalletActivity[] = [];

  for (let i = 0; i < combined.length; i++) {
    const tx = combined[i];
    const dedupeKey = `${tx.hash}:${tx.asset ?? 'ETH'}:${tx.from}:${tx.to ?? ''}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const toLower = (tx.to ?? '').toLowerCase();
    const fromLower = tx.from.toLowerCase();
    const routerLabel = KNOWN_DEX_ROUTERS[toLower] || KNOWN_DEX_ROUTERS[fromLower];
    const txInfo = txDirectionMap.get(tx.hash);

    let type: ActivityType = fromLower === lowerAddr ? 'send' : 'receive';
    if (routerLabel || (txInfo?.hasOut && txInfo?.hasIn)) {
      type = 'swap';
    }

    const blockDec = tx.blockNum ? parseInt(tx.blockNum, 16).toString() : '0';

    activities.push({
      id: `${chainKey}:${tx.hash}:${i}`,
      hash: tx.hash,
      chain: chainKey,
      type,
      timestamp: tx.metadata?.blockTimestamp ?? new Date().toISOString(),
      blockNum: blockDec,
      from: tx.from,
      to: tx.to ?? '',
      asset: tx.asset ?? chain.symbol,
      amount: typeof tx.value === 'number' ? tx.value : 0,
      counterpartyLabel: routerLabel,
      explorerUrl: `${chain.explorerUrl}/tx/${tx.hash}`,
    });
  }

  return activities;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { address?: string; chain?: ChainKey | 'all' };
    const address = body.address?.trim();

    if (!address || !isValidEvmAddress(address)) {
      return NextResponse.json({ error: 'Valid EVM address is required' }, { status: 400 });
    }

    const apiKey = process.env.ALCHEMY_API_KEY || process.env.NEXT_PUBLIC_ALCHEMY_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ activities: [], warning: 'Alchemy API key not configured' });
    }

    const chains: ChainKey[] =
      body.chain && body.chain !== 'all' ? [body.chain] : ['ethereum', 'base', 'arbitrum'];

    const perChain = await Promise.all(
      chains
        .filter((c) => MAINNET_CHAINS.includes(c))
        .map((c) => fetchChainTransfers(address, c, apiKey))
    );

    const activities = perChain
      .flat()
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 60);

    return NextResponse.json({ activities });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch transactions';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
