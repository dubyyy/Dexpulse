import type { ChainInfo, ChainKey, CurrencyCode } from './types';

export const SUPPORTED_CHAINS: Record<ChainKey, ChainInfo> = {
  ethereum: {
    key: 'ethereum',
    chainId: 1,
    name: 'Ethereum Mainnet',
    shortName: 'Ethereum',
    symbol: 'ETH',
    alchemySubdomain: 'eth-mainnet',
    rpcUrl: 'https://eth.llamarpc.com',
    explorerUrl: 'https://etherscan.io',
    coingeckoPlatform: 'ethereum',
    nativeCoingeckoId: 'ethereum',
    color: '#627EEA',
  },
  base: {
    key: 'base',
    chainId: 8453,
    name: 'Base',
    shortName: 'Base',
    symbol: 'ETH',
    alchemySubdomain: 'base-mainnet',
    rpcUrl: 'https://mainnet.base.org',
    explorerUrl: 'https://basescan.org',
    coingeckoPlatform: 'base',
    nativeCoingeckoId: 'ethereum',
    color: '#0052FF',
  },
  arbitrum: {
    key: 'arbitrum',
    chainId: 42161,
    name: 'Arbitrum One',
    shortName: 'Arbitrum',
    symbol: 'ETH',
    alchemySubdomain: 'arb-mainnet',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    explorerUrl: 'https://arbiscan.io',
    coingeckoPlatform: 'arbitrum-one',
    nativeCoingeckoId: 'ethereum',
    color: '#28A0F0',
  },
  optimism: {
    key: 'optimism',
    chainId: 10,
    name: 'Optimism',
    shortName: 'OP Mainnet',
    symbol: 'ETH',
    alchemySubdomain: 'opt-mainnet',
    rpcUrl: 'https://mainnet.optimism.io',
    explorerUrl: 'https://optimistic.etherscan.io',
    coingeckoPlatform: 'optimistic-ethereum',
    nativeCoingeckoId: 'ethereum',
    color: '#FF0420',
  },
  polygon: {
    key: 'polygon',
    chainId: 137,
    name: 'Polygon PoS',
    shortName: 'Polygon',
    symbol: 'POL',
    alchemySubdomain: 'polygon-mainnet',
    rpcUrl: 'https://polygon-rpc.com',
    explorerUrl: 'https://polygonscan.com',
    coingeckoPlatform: 'polygon-pos',
    nativeCoingeckoId: 'matic-network',
    color: '#8247E5',
  },
  'zksync-sepolia': {
    key: 'zksync-sepolia',
    chainId: 300,
    name: 'zkSync Sepolia',
    shortName: 'zkSync Testnet',
    symbol: 'ETH',
    alchemySubdomain: null,
    rpcUrl: 'https://sepolia.era.zksync.dev',
    explorerUrl: 'https://sepolia.explorer.zksync.io',
    coingeckoPlatform: 'zksync',
    nativeCoingeckoId: 'ethereum',
    color: '#8C8DFC',
    isTestnet: true,
  },
};

export const CHAIN_LIST: ChainInfo[] = Object.values(SUPPORTED_CHAINS);

export const MAINNET_CHAINS: ChainKey[] = [
  'ethereum',
  'base',
  'arbitrum',
  'optimism',
  'polygon',
];

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rateFromUsd: number }> = {
  USD: { symbol: '$', rateFromUsd: 1 },
  EUR: { symbol: '€', rateFromUsd: 0.92 },
  GBP: { symbol: '£', rateFromUsd: 0.79 },
  ETH: { symbol: 'Ξ', rateFromUsd: 1 / 3450 },
};

export function formatCurrency(
  usdAmount: number,
  currency: CurrencyCode = 'USD',
  ethPriceUsd = 3450,
  compact = false
): string {
  if (!Number.isFinite(usdAmount)) return '$0.00';

  if (currency === 'ETH') {
    const ethVal = ethPriceUsd > 0 ? usdAmount / ethPriceUsd : 0;
    return `${ethVal.toFixed(ethVal >= 10 ? 2 : 4)} ETH`;
  }

  const rate = CURRENCY_RATES[currency]?.rateFromUsd ?? 1;
  const converted = usdAmount * rate;

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation: compact && Math.abs(converted) >= 1_000_000 ? 'compact' : 'standard',
    maximumFractionDigits: Math.abs(converted) < 1 && converted !== 0 ? 4 : 2,
  }).format(converted);
}

export function formatTokenAmount(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) return '0';
  if (amount < 0.0001) return '< 0.0001';
  if (amount < 1) return amount.toFixed(4);
  if (amount < 1000) return amount.toLocaleString('en-US', { maximumFractionDigits: 4 });
  return amount.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export function formatPercent(pct: number): string {
  if (!Number.isFinite(pct)) return '0.00%';
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(2)}%`;
}

export function shortenAddress(address?: string | null, chars = 4): string {
  if (!address) return '';
  if (address.length <= chars * 2 + 2) return address;
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function isValidEvmAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}
