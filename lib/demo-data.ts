import type {
  ChartPoint,
  DexPool,
  LiquidityPosition,
  MarketToken,
  PortfolioSummary,
  Timeframe,
  TokenHolding,
  WalletActivity,
  WatchedWallet,
} from './types';

export const DEMO_ADDRESS = '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';

export const PRESET_WATCH_WALLETS: WatchedWallet[] = [
  {
    address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
    label: 'vitalik.eth',
    addedAt: '2026-01-01T00:00:00Z',
  },
  {
    address: '0x220866B1A2219f40e72f5c628B65D54268cA3A9D',
    label: 'VB 3 Vault',
    addedAt: '2026-01-01T00:00:00Z',
  },
];

export const KNOWN_STABLECOIN_SYMBOLS = new Set([
  'USDC',
  'USDT',
  'DAI',
  'LUSD',
  'FEI',
  'FRAX',
  'USDE',
  'PYUSD',
  'CRVUSD',
  'GHO',
  'USDbC',
  'USDC.e',
]);

export const KNOWN_DEFI_SYMBOLS = new Set([
  'UNI',
  'AAVE',
  'LINK',
  'LDO',
  'CRV',
  'MKR',
  'SNX',
  'COMP',
  'PENDLE',
  'AERO',
  'GMX',
  'ARB',
  'OP',
  'ENA',
  'SUSHI',
  '1INCH',
  'RPL',
]);

export const KNOWN_BLUECHIP_SYMBOLS = new Set([
  'ETH',
  'WETH',
  'WBTC',
  'BTC',
  'stETH',
  'wstETH',
  'cbETH',
  'rETH',
  'POL',
  'MATIC',
  'SOL',
]);

export const SYMBOL_TO_COINGECKO_ID: Record<string, string> = {
  ETH: 'ethereum',
  WETH: 'weth',
  WBTC: 'wrapped-bitcoin',
  STETH: 'staked-ether',
  WSTETH: 'wrapped-steth',
  CBETH: 'coinbase-wrapped-staked-eth',
  RETH: 'rocket-pool-eth',
  USDC: 'usd-coin',
  'USDC.E': 'usd-coin',
  USDBC: 'bridged-usd-coin-base',
  USDT: 'tether',
  DAI: 'dai',
  LUSD: 'liquity-usd',
  FRAX: 'frax',
  USDE: 'ethena-usde',
  PYUSD: 'paypal-usd',
  UNI: 'uniswap',
  AAVE: 'aave',
  LINK: 'chainlink',
  LDO: 'lido-dao',
  CRV: 'curve-dao-token',
  MKR: 'maker',
  PENDLE: 'pendle',
  AERO: 'aerodrome-finance',
  GMX: 'gmx',
  ARB: 'arbitrum',
  OP: 'optimism',
  POL: 'matic-network',
  MATIC: 'matic-network',
  ENA: 'ethena',
  PEPE: 'pepe',
  SHIB: 'shiba-inu',
  ENS: 'ethereum-name-service',
  '1INCH': '1inch',
};

export const DEMO_TOKENS: TokenHolding[] = [
  {
    id: 'ethereum:native',
    chain: 'ethereum',
    contractAddress: 'native',
    name: 'Ethereum',
    symbol: 'ETH',
    decimals: 18,
    balance: 14.82,
    priceUsd: 3465.4,
    change24h: 3.42,
    valueUsd: 51357.23,
    weightPct: 37.84,
    category: 'native',
    logo: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
  },
  {
    id: 'ethereum:0x2260fac5e5542a773aa44fbcfedf7c193bc2c599',
    chain: 'ethereum',
    contractAddress: '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599',
    name: 'Wrapped Bitcoin',
    symbol: 'WBTC',
    decimals: 8,
    balance: 0.34,
    priceUsd: 96420.0,
    change24h: 2.15,
    valueUsd: 32782.8,
    weightPct: 24.15,
    category: 'bluechip',
    logo: 'https://assets.coingecko.com/coins/images/7598/small/wrapped_bitcoin_wbtc.png',
  },
  {
    id: 'base:0x833589fcd6edb6e08f4c7c32d4f71b54bda02913',
    chain: 'base',
    contractAddress: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913',
    name: 'USD Coin',
    symbol: 'USDC',
    decimals: 6,
    balance: 18450.0,
    priceUsd: 1.0,
    change24h: 0.01,
    valueUsd: 18450.0,
    weightPct: 13.59,
    category: 'stablecoin',
    logo: 'https://assets.coingecko.com/coins/images/6319/small/usdc.png',
  },
  {
    id: 'ethereum:0x1f9840a85d5af5bf1d1762f925bdaddc4201f984',
    chain: 'ethereum',
    contractAddress: '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984',
    name: 'Uniswap',
    symbol: 'UNI',
    decimals: 18,
    balance: 685.0,
    priceUsd: 14.85,
    change24h: 6.84,
    valueUsd: 10172.25,
    weightPct: 7.49,
    category: 'defi',
    logo: 'https://assets.coingecko.com/coins/images/12504/small/uni.jpg',
  },
  {
    id: 'ethereum:0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9',
    chain: 'ethereum',
    contractAddress: '0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9',
    name: 'Aave',
    symbol: 'AAVE',
    decimals: 18,
    balance: 24.5,
    priceUsd: 318.2,
    change24h: 4.91,
    valueUsd: 7795.9,
    weightPct: 5.74,
    category: 'defi',
    logo: 'https://assets.coingecko.com/coins/images/12645/small/aave-token-round.png',
  },
  {
    id: 'arbitrum:0x912ce59144191c1204e64559fe8253a0e49e6548',
    chain: 'arbitrum',
    contractAddress: '0x912ce59144191c1204e64559fe8253a0e49e6548',
    name: 'Arbitrum',
    symbol: 'ARB',
    decimals: 18,
    balance: 6400.0,
    priceUsd: 0.94,
    change24h: -1.82,
    valueUsd: 6016.0,
    weightPct: 4.43,
    category: 'defi',
    logo: 'https://assets.coingecko.com/coins/images/16547/small/photo_2023-03-29_21.47.00.jpeg',
  },
  {
    id: 'base:0x940181a94a35a4569e4529a3cdfb74e38fd98631',
    chain: 'base',
    contractAddress: '0x940181a94a35a4569e4529a3cdfb74e38fd98631',
    name: 'Aerodrome Finance',
    symbol: 'AERO',
    decimals: 18,
    balance: 3100.0,
    priceUsd: 1.48,
    change24h: 9.14,
    valueUsd: 4588.0,
    weightPct: 3.38,
    category: 'defi',
    logo: 'https://assets.coingecko.com/coins/images/31745/small/token.png',
  },
  {
    id: 'arbitrum:0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9',
    chain: 'arbitrum',
    contractAddress: '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9',
    name: 'Tether USD',
    symbol: 'USDT',
    decimals: 6,
    balance: 4560.0,
    priceUsd: 1.0,
    change24h: 0.0,
    valueUsd: 4560.0,
    weightPct: 3.36,
    category: 'stablecoin',
    logo: 'https://assets.coingecko.com/coins/images/325/small/Tether.png',
  },
];

export function buildDemoPortfolio(): PortfolioSummary {
  const totalValueUsd = DEMO_TOKENS.reduce((acc, t) => acc + t.valueUsd, 0);
  const change24hUsd = DEMO_TOKENS.reduce((acc, t) => {
    const prev = t.valueUsd / (1 + t.change24h / 100);
    return acc + (t.valueUsd - prev);
  }, 0);
  const change24hPct = totalValueUsd > 0 ? (change24hUsd / (totalValueUsd - change24hUsd)) * 100 : 0;
  const stablecoins = DEMO_TOKENS.filter((t) => t.category === 'stablecoin');
  const stablecoinValueUsd = stablecoins.reduce((acc, t) => acc + t.valueUsd, 0);

  const chainTotals = new Map<string, { valueUsd: number; count: number }>();
  for (const t of DEMO_TOKENS) {
    const cur = chainTotals.get(t.chain) ?? { valueUsd: 0, count: 0 };
    cur.valueUsd += t.valueUsd;
    cur.count += 1;
    chainTotals.set(t.chain, cur);
  }

  return {
    address: DEMO_ADDRESS,
    totalValueUsd,
    change24hUsd,
    change24hPct,
    nativeEthBalance: 14.82,
    nativeEthValueUsd: 51357.23,
    tokenCount: DEMO_TOKENS.length,
    stablecoinValueUsd,
    stablecoinPct: (stablecoinValueUsd / totalValueUsd) * 100,
    topHoldings: DEMO_TOKENS.slice(0, 5),
    stablecoins,
    tokens: DEMO_TOKENS,
    chainBreakdown: [
      {
        chain: 'ethereum',
        name: 'Ethereum Mainnet',
        valueUsd: 102108.18,
        pct: (102108.18 / totalValueUsd) * 100,
        tokenCount: 4,
        color: '#627EEA',
      },
      {
        chain: 'base',
        name: 'Base',
        valueUsd: 23038.0,
        pct: (23038.0 / totalValueUsd) * 100,
        tokenCount: 2,
        color: '#0052FF',
      },
      {
        chain: 'arbitrum',
        name: 'Arbitrum One',
        valueUsd: 10576.0,
        pct: (10576.0 / totalValueUsd) * 100,
        tokenCount: 2,
        color: '#28A0F0',
      },
    ],
    fetchedAt: new Date().toISOString(),
    isDemo: true,
  };
}

export function generatePortfolioChart(baseValueUsd: number, timeframe: Timeframe): ChartPoint[] {
  const configs: Record<Timeframe, { points: number; stepMs: number; volatility: number; drift: number }> = {
    '1H': { points: 12, stepMs: 5 * 60 * 1000, volatility: 0.004, drift: 0.002 },
    '24H': { points: 24, stepMs: 60 * 60 * 1000, volatility: 0.012, drift: 0.024 },
    '7D': { points: 28, stepMs: 6 * 60 * 60 * 1000, volatility: 0.025, drift: 0.068 },
    '1M': { points: 30, stepMs: 24 * 60 * 60 * 1000, volatility: 0.045, drift: 0.145 },
    '1Y': { points: 24, stepMs: 15 * 24 * 60 * 60 * 1000, volatility: 0.09, drift: 0.42 },
  };

  const cfg = configs[timeframe];
  const now = Date.now();
  const safeBase = baseValueUsd > 0 ? baseValueUsd : 135722.18;
  const startVal = safeBase / (1 + cfg.drift);
  const points: ChartPoint[] = [];

  for (let i = 0; i < cfg.points; i++) {
    const progress = i / (cfg.points - 1);
    const ts = now - (cfg.points - 1 - i) * cfg.stepMs;
    const wave =
      Math.sin(i * 0.75) * cfg.volatility * 0.65 +
      Math.cos(i * 1.45) * cfg.volatility * 0.35;
    const ethWave =
      Math.sin(i * 0.65 + 0.5) * cfg.volatility * 0.8 +
      Math.cos(i * 1.2) * cfg.volatility * 0.25;

    const val =
      i === cfg.points - 1
        ? safeBase
        : startVal * (1 + cfg.drift * progress + wave * (1 - progress * 0.3));
    const ethBench =
      i === cfg.points - 1
        ? safeBase * 0.965
        : startVal * (1 + cfg.drift * 0.82 * progress + ethWave);

    const d = new Date(ts);
    const label =
      timeframe === '1H' || timeframe === '24H'
        ? d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
        : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    points.push({
      label,
      timestamp: ts,
      valueUsd: Number(val.toFixed(2)),
      ethBenchmarkUsd: Number(ethBench.toFixed(2)),
    });
  }

  return points;
}

export const DEMO_ACTIVITIES: WalletActivity[] = [
  {
    id: 'act-1',
    hash: '0x9a4f23b18c7d12e84f60a1c39f21d9e028a6b51e44c3d8a21e7b09d4e31a8f12',
    chain: 'ethereum',
    type: 'swap',
    timestamp: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    blockNum: '21488920',
    from: DEMO_ADDRESS,
    to: '0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD',
    asset: 'USDC → ETH',
    amount: 2.15,
    valueUsd: 7450.61,
    counterpartyLabel: 'Uniswap Universal Router',
    explorerUrl: 'https://etherscan.io/tx/0x9a4f23b18c7d12e84f60a1c39f21d9e028a6b51e44c3d8a21e7b09d4e31a8f12',
  },
  {
    id: 'act-2',
    hash: '0x4b128e0d7c3f8a91e52a1b4c8d9e0f23456789abcdef1234567890abcdef1122',
    chain: 'base',
    type: 'lp',
    timestamp: new Date(Date.now() - 3.5 * 3600 * 1000).toISOString(),
    blockNum: '24109841',
    from: DEMO_ADDRESS,
    to: '0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43',
    asset: 'WETH / USDC LP',
    amount: 14200,
    valueUsd: 14200.0,
    counterpartyLabel: 'Aerodrome Router',
    explorerUrl: 'https://basescan.org/tx/0x4b128e0d7c3f8a91e52a1b4c8d9e0f23456789abcdef1234567890abcdef1122',
  },
  {
    id: 'act-3',
    hash: '0x7c88d1e2f3a4b5c6d7e8f90123456789abcdef0123456789abcdef0123456789',
    chain: 'arbitrum',
    type: 'swap',
    timestamp: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    blockNum: '285104221',
    from: DEMO_ADDRESS,
    to: '0x111111125421cA6dc452d289314280a0f8842A65',
    asset: 'ETH → ARB',
    amount: 3200,
    valueUsd: 3008.0,
    counterpartyLabel: '1inch Aggregation Router v6',
    explorerUrl: 'https://arbiscan.io/tx/0x7c88d1e2f3a4b5c6d7e8f90123456789abcdef0123456789abcdef0123456789',
  },
  {
    id: 'act-4',
    hash: '0x2d901a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f7',
    chain: 'ethereum',
    type: 'receive',
    timestamp: new Date(Date.now() - 2 * 86400 * 1000).toISOString(),
    blockNum: '21472104',
    from: '0x28C6c06298d514Db089934071355E5743bf21d60',
    to: DEMO_ADDRESS,
    asset: 'AAVE',
    amount: 12.5,
    valueUsd: 3977.5,
    counterpartyLabel: 'Binance Hot Wallet',
    explorerUrl: 'https://etherscan.io/tx/0x2d901a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f7',
  },
  {
    id: 'act-5',
    hash: '0x8e5f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7',
    chain: 'base',
    type: 'send',
    timestamp: new Date(Date.now() - 4 * 86400 * 1000).toISOString(),
    blockNum: '23881203',
    from: DEMO_ADDRESS,
    to: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    asset: 'USDC',
    amount: 1250,
    valueUsd: 1250.0,
    counterpartyLabel: 'Treasury Cold Safe',
    explorerUrl: 'https://basescan.org/tx/0x8e5f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7',
  },
];

export const DEMO_LP_POSITIONS: LiquidityPosition[] = [
  {
    id: 'lp-uni-eth-usdc',
    protocol: 'Uniswap v3',
    chain: 'ethereum',
    pair: 'ETH / USDC',
    token0Symbol: 'ETH',
    token1Symbol: 'USDC',
    feeTier: '0.05%',
    liquidityUsd: 28400,
    unclaimedFeesUsd: 412.85,
    apy: 24.6,
    inRange: true,
    rangeMin: 2950,
    rangeMax: 3950,
    currentPrice: 3465.4,
    pnlUsd: 1840.2,
    pnlPct: 6.92,
  },
  {
    id: 'lp-aero-weth-aero',
    protocol: 'Aerodrome Slipstream',
    chain: 'base',
    pair: 'WETH / AERO',
    token0Symbol: 'WETH',
    token1Symbol: 'AERO',
    feeTier: '0.30%',
    liquidityUsd: 14200,
    unclaimedFeesUsd: 268.4,
    apy: 58.2,
    inRange: true,
    rangeMin: 0.00031,
    rangeMax: 0.00054,
    currentPrice: 0.000427,
    pnlUsd: 1190.5,
    pnlPct: 9.15,
  },
  {
    id: 'lp-camelot-arb-eth',
    protocol: 'Camelot v3',
    chain: 'arbitrum',
    pair: 'ARB / ETH',
    token0Symbol: 'ARB',
    token1Symbol: 'ETH',
    feeTier: '0.20%',
    liquidityUsd: 8950,
    unclaimedFeesUsd: 74.1,
    apy: 18.9,
    inRange: false,
    rangeMin: 0.00029,
    rangeMax: 0.00041,
    currentPrice: 0.000271,
    pnlUsd: -215.4,
    pnlPct: -2.35,
  },
];

export const FALLBACK_MARKET_TOKENS: MarketToken[] = [
  {
    id: 'ethereum',
    symbol: 'ETH',
    name: 'Ethereum',
    image: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
    priceUsd: 3465.4,
    change24h: 3.42,
    change7d: 8.15,
    marketCap: 417_200_000_000,
    volume24h: 22_400_000_000,
    sparkline: [3190, 3240, 3215, 3290, 3350, 3410, 3465],
    category: 'Layer 1',
  },
  {
    id: 'wrapped-bitcoin',
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    image: 'https://assets.coingecko.com/coins/images/7598/small/wrapped_bitcoin_wbtc.png',
    priceUsd: 96420.0,
    change24h: 2.15,
    change7d: 5.4,
    marketCap: 14_800_000_000,
    volume24h: 410_000_000,
    sparkline: [91400, 92100, 93400, 92900, 94600, 95800, 96420],
    category: 'Wrapped',
  },
  {
    id: 'uniswap',
    symbol: 'UNI',
    name: 'Uniswap',
    image: 'https://assets.coingecko.com/coins/images/12504/small/uni.jpg',
    priceUsd: 14.85,
    change24h: 6.84,
    change7d: 14.2,
    marketCap: 8_910_000_000,
    volume24h: 690_000_000,
    sparkline: [12.9, 13.2, 13.6, 13.4, 14.0, 14.3, 14.85],
    category: 'DEX',
  },
  {
    id: 'aave',
    symbol: 'AAVE',
    name: 'Aave',
    image: 'https://assets.coingecko.com/coins/images/12645/small/aave-token-round.png',
    priceUsd: 318.2,
    change24h: 4.91,
    change7d: 11.7,
    marketCap: 4_780_000_000,
    volume24h: 510_000_000,
    sparkline: [284, 291, 298, 295, 304, 311, 318.2],
    category: 'Lending',
  },
  {
    id: 'chainlink',
    symbol: 'LINK',
    name: 'Chainlink',
    image: 'https://assets.coingecko.com/coins/images/877/small/chainlink-new-logo.png',
    priceUsd: 22.65,
    change24h: 1.94,
    change7d: 6.3,
    marketCap: 14_400_000_000,
    volume24h: 820_000_000,
    sparkline: [21.1, 21.4, 21.9, 21.7, 22.0, 22.3, 22.65],
    category: 'Oracle',
  },
  {
    id: 'aerodrome-finance',
    symbol: 'AERO',
    name: 'Aerodrome Finance',
    image: 'https://assets.coingecko.com/coins/images/31745/small/token.png',
    priceUsd: 1.48,
    change24h: 9.14,
    change7d: 19.5,
    marketCap: 1_080_000_000,
    volume24h: 145_000_000,
    sparkline: [1.22, 1.28, 1.31, 1.35, 1.39, 1.44, 1.48],
    category: 'DEX',
  },
  {
    id: 'arbitrum',
    symbol: 'ARB',
    name: 'Arbitrum',
    image: 'https://assets.coingecko.com/coins/images/16547/small/photo_2023-03-29_21.47.00.jpeg',
    priceUsd: 0.94,
    change24h: -1.82,
    change7d: 2.1,
    marketCap: 3_850_000_000,
    volume24h: 340_000_000,
    sparkline: [0.91, 0.93, 0.96, 0.97, 0.95, 0.96, 0.94],
    category: 'Layer 2',
  },
  {
    id: 'pendle',
    symbol: 'PENDLE',
    name: 'Pendle',
    image: 'https://assets.coingecko.com/coins/images/15069/small/Pendle_Logo_Normal-03.png',
    priceUsd: 5.42,
    change24h: 5.2,
    change7d: 12.8,
    marketCap: 890_000_000,
    volume24h: 162_000_000,
    sparkline: [4.8, 4.92, 5.05, 5.1, 5.18, 5.31, 5.42],
    category: 'Yield',
  },
];

export const FALLBACK_DEX_POOLS: DexPool[] = [
  {
    poolId: 'uni-v3-eth-usdc-005',
    protocol: 'uniswap-v3',
    chain: 'Ethereum',
    symbol: 'WETH-USDC',
    tvlUsd: 248_500_000,
    apy: 24.6,
    apyBase: 24.6,
    apyReward: 0,
    ilRisk: 'yes',
  },
  {
    poolId: 'aero-cl-weth-usdc',
    protocol: 'aerodrome-slipstream',
    chain: 'Base',
    symbol: 'WETH-USDC',
    tvlUsd: 92_400_000,
    apy: 46.2,
    apyBase: 14.8,
    apyReward: 31.4,
    ilRisk: 'yes',
  },
  {
    poolId: 'curve-3pool',
    protocol: 'curve-dex',
    chain: 'Ethereum',
    symbol: 'DAI-USDC-USDT',
    tvlUsd: 185_200_000,
    apy: 6.45,
    apyBase: 3.12,
    apyReward: 3.33,
    ilRisk: 'no',
  },
  {
    poolId: 'uni-v3-wbtc-eth',
    protocol: 'uniswap-v3',
    chain: 'Arbitrum',
    symbol: 'WBTC-WETH',
    tvlUsd: 64_100_000,
    apy: 15.8,
    apyBase: 15.8,
    apyReward: 0,
    ilRisk: 'yes',
  },
  {
    poolId: 'aero-weth-aero',
    protocol: 'aerodrome-slipstream',
    chain: 'Base',
    symbol: 'WETH-AERO',
    tvlUsd: 41_800_000,
    apy: 58.2,
    apyBase: 18.4,
    apyReward: 39.8,
    ilRisk: 'yes',
  },
  {
    poolId: 'aave-v3-usdc-eth',
    protocol: 'aave-v3',
    chain: 'Ethereum',
    symbol: 'USDC',
    tvlUsd: 1_920_000_000,
    apy: 8.15,
    apyBase: 8.15,
    apyReward: 0,
    ilRisk: 'no',
  },
];
