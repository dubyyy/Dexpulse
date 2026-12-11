export type ChainKey =
  | 'ethereum'
  | 'base'
  | 'arbitrum'
  | 'optimism'
  | 'polygon'
  | 'zksync-sepolia';

export type ChainFilter = 'all' | ChainKey;

export type Timeframe = '1H' | '24H' | '7D' | '1M' | '1Y';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'ETH';

export type TokenCategory = 'native' | 'bluechip' | 'stablecoin' | 'defi' | 'other';

export interface ChainInfo {
  key: ChainKey;
  chainId: number;
  name: string;
  shortName: string;
  symbol: string;
  alchemySubdomain: string | null;
  rpcUrl: string;
  explorerUrl: string;
  coingeckoPlatform: string;
  nativeCoingeckoId: string;
  color: string;
  isTestnet?: boolean;
}

export interface TokenHolding {
  id: string; // `${chain}:${contractAddress}`
  chain: ChainKey;
  contractAddress: string; // 'native' for native coin
  name: string;
  symbol: string;
  decimals: number;
  balance: number;
  priceUsd: number;
  change24h: number;
  valueUsd: number;
  weightPct: number;
  category: TokenCategory;
  logo?: string;
}

export interface ChainBreakdown {
  chain: ChainKey;
  name: string;
  valueUsd: number;
  pct: number;
  tokenCount: number;
  color: string;
}

export interface PortfolioSummary {
  address: string;
  totalValueUsd: number;
  change24hUsd: number;
  change24hPct: number;
  nativeEthBalance: number;
  nativeEthValueUsd: number;
  tokenCount: number;
  stablecoinValueUsd: number;
  stablecoinPct: number;
  topHoldings: TokenHolding[];
  stablecoins: TokenHolding[];
  tokens: TokenHolding[];
  chainBreakdown: ChainBreakdown[];
  fetchedAt: string;
  isDemo?: boolean;
  warnings?: string[];
}

export interface ChartPoint {
  label: string;
  timestamp: number;
  valueUsd: number;
  ethBenchmarkUsd: number;
}

export type ActivityType = 'swap' | 'receive' | 'send' | 'lp' | 'approve';

export interface WalletActivity {
  id: string;
  hash: string;
  chain: ChainKey;
  type: ActivityType;
  timestamp: string;
  blockNum: string;
  from: string;
  to: string;
  asset: string;
  amount: number;
  valueUsd?: number;
  counterpartyLabel?: string;
  explorerUrl: string;
}

export interface LiquidityPosition {
  id: string;
  protocol: string;
  chain: ChainKey;
  pair: string;
  token0Symbol: string;
  token1Symbol: string;
  feeTier: string;
  liquidityUsd: number;
  unclaimedFeesUsd: number;
  apy: number;
  inRange: boolean;
  rangeMin: number;
  rangeMax: number;
  currentPrice: number;
  pnlUsd: number;
  pnlPct: number;
}

export interface DexPool {
  poolId: string;
  protocol: string;
  chain: string;
  symbol: string;
  tvlUsd: number;
  apy: number;
  apyBase: number;
  apyReward: number;
  volumeUsd24h?: number;
  ilRisk?: string;
}

export interface MarketToken {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  priceUsd: number;
  change24h: number;
  change7d: number;
  marketCap: number;
  volume24h: number;
  sparkline: number[];
  category: string;
}

export interface WatchedWallet {
  address: string;
  label: string;
  addedAt: string;
}

export interface AppSettings {
  currency: CurrencyCode;
  hideDust: boolean;
  dustThresholdUsd: number;
  autoRefreshSec: number; // 0 = manual
  defaultChain: ChainFilter;
}
