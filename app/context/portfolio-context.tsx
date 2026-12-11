'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAccount } from 'wagmi';
import { isValidEvmAddress } from '@/lib/chains';
import {
  DEMO_ACTIVITIES,
  DEMO_ADDRESS,
  DEMO_LP_POSITIONS,
  PRESET_WATCH_WALLETS,
  buildDemoPortfolio,
} from '@/lib/demo-data';
import type {
  AppSettings,
  ChainFilter,
  LiquidityPosition,
  PortfolioSummary,
  Timeframe,
  TokenHolding,
  WalletActivity,
  WatchedWallet,
} from '@/lib/types';

export type WalletMode = 'connected' | 'watch' | 'demo';

export const MASKED_VALUE = 'xxxxxxx';

interface PortfolioContextValue {
  mode: WalletMode;
  /** True until a wallet is connected or watched: holdings values are hidden. */
  hideValues: boolean;
  /** True once saved preferences have been read from localStorage. */
  hydrated: boolean;
  /** Returns the formatted value, or the mask while hideValues is true. */
  mask: (formatted: string) => string;
  activeAddress: string;
  connectedAddress?: string;
  isConnected: boolean;
  selectedChain: ChainFilter;
  setSelectedChain: (chain: ChainFilter) => void;
  timeframe: Timeframe;
  setTimeframe: (tf: Timeframe) => void;
  portfolio: PortfolioSummary;
  visibleTokens: TokenHolding[];
  activities: WalletActivity[];
  lpPositions: LiquidityPosition[];
  addLpPosition: (pos: Omit<LiquidityPosition, 'id'>) => void;
  removeLpPosition: (id: string) => void;
  isLoadingPortfolio: boolean;
  isLoadingActivities: boolean;
  portfolioError: string | null;
  refreshPortfolio: () => Promise<void>;
  watchedWallets: WatchedWallet[];
  addWatchedWallet: (address: string, label?: string) => boolean;
  removeWatchedWallet: (address: string) => void;
  selectWatchAddress: (address: string) => void;
  activateConnectedWallet: () => void;
  enableDemoMode: () => void;
  watchlistIds: string[];
  toggleWatchlist: (coinId: string) => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetLocalData: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  currency: 'USD',
  hideDust: false,
  dustThresholdUsd: 1,
  autoRefreshSec: 0,
  defaultChain: 'all',
};

const STORAGE_KEYS = {
  watchedWallets: 'dex_tracker_watched_wallets_v1',
  watchlistIds: 'dex_tracker_watchlist_v1',
  settings: 'dex_tracker_settings_v1',
  lpPositions: 'dex_tracker_lp_positions_v1',
  activeWatch: 'dex_tracker_active_watch_v1',
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const { address: connectedAddress, isConnected } = useAccount();

  const [mode, setMode] = useState<WalletMode>('demo');
  const [watchAddress, setWatchAddress] = useState<string>('');
  const [selectedChain, setSelectedChain] = useState<ChainFilter>('all');
  const [timeframe, setTimeframe] = useState<Timeframe>('7D');

  const [portfolio, setPortfolio] = useState<PortfolioSummary>(() => buildDemoPortfolio());
  const [activities, setActivities] = useState<WalletActivity[]>(DEMO_ACTIVITIES);
  const [customLpPositions, setCustomLpPositions] = useState<LiquidityPosition[]>([]);
  const [isLoadingPortfolio, setIsLoadingPortfolio] = useState(false);
  const [isLoadingActivities, setIsLoadingActivities] = useState(false);
  const [portfolioError, setPortfolioError] = useState<string | null>(null);

  const [watchedWallets, setWatchedWallets] = useState<WatchedWallet[]>(PRESET_WATCH_WALLETS);
  const [watchlistIds, setWatchlistIds] = useState<string[]>([
    'ethereum',
    'uniswap',
    'aave',
    'aerodrome-finance',
  ]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted preferences from localStorage
  useEffect(() => {
    try {
      const savedWallets = localStorage.getItem(STORAGE_KEYS.watchedWallets);
      if (savedWallets) setWatchedWallets(JSON.parse(savedWallets));

      const savedWatchlist = localStorage.getItem(STORAGE_KEYS.watchlistIds);
      if (savedWatchlist) setWatchlistIds(JSON.parse(savedWatchlist));

      const savedSettings = localStorage.getItem(STORAGE_KEYS.settings);
      if (savedSettings) {
        const parsed = { ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) };
        setSettings(parsed);
        setSelectedChain(parsed.defaultChain);
      }

      const savedLp = localStorage.getItem(STORAGE_KEYS.lpPositions);
      if (savedLp) setCustomLpPositions(JSON.parse(savedLp));

      const savedActiveWatch = localStorage.getItem(STORAGE_KEYS.activeWatch);
      if (savedActiveWatch && isValidEvmAddress(savedActiveWatch)) {
        setWatchAddress(savedActiveWatch);
        setMode('watch');
      }
    } catch {
      // ignore localStorage parse errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Automatically switch to connected wallet when user connects
  useEffect(() => {
    if (!hydrated) return;
    if (isConnected && connectedAddress) {
      setMode('connected');
    } else if (mode === 'connected') {
      setMode(watchAddress ? 'watch' : 'demo');
    }
  }, [isConnected, connectedAddress, hydrated, mode, watchAddress]);

  const activeAddress = useMemo(() => {
    if (mode === 'connected' && connectedAddress) return connectedAddress;
    if (mode === 'watch' && isValidEvmAddress(watchAddress)) return watchAddress;
    return DEMO_ADDRESS;
  }, [mode, connectedAddress, watchAddress]);

  const fetchLivePortfolio = useCallback(async (targetAddress: string) => {
    setIsLoadingPortfolio(true);
    setIsLoadingActivities(true);
    setPortfolioError(null);

    try {
      const [portRes, txRes] = await Promise.all([
        fetch('/api/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address: targetAddress }),
        }),
        fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address: targetAddress, chain: 'all' }),
        }),
      ]);

      if (!portRes.ok) {
        const err = (await portRes.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || `Portfolio request failed (${portRes.status})`);
      }

      const portData = (await portRes.json()) as PortfolioSummary;
      setPortfolio(portData);

      if (txRes.ok) {
        const txData = (await txRes.json()) as { activities?: WalletActivity[] };
        setActivities(txData.activities ?? []);
      } else {
        setActivities([]);
      }
    } catch (err) {
      setPortfolioError(err instanceof Error ? err.message : 'Failed to load live wallet data');
    } finally {
      setIsLoadingPortfolio(false);
      setIsLoadingActivities(false);
    }
  }, []);

  const refreshPortfolio = useCallback(async () => {
    if (mode === 'demo') {
      setPortfolio(buildDemoPortfolio());
      setActivities(DEMO_ACTIVITIES);
      setPortfolioError(null);
      return;
    }
    await fetchLivePortfolio(activeAddress);
  }, [mode, activeAddress, fetchLivePortfolio]);

  useEffect(() => {
    if (!hydrated) return;
    refreshPortfolio();
  }, [hydrated, mode, activeAddress, refreshPortfolio]);

  // Optional auto-refresh
  useEffect(() => {
    if (mode === 'demo' || settings.autoRefreshSec <= 0) return;
    const id = setInterval(() => {
      refreshPortfolio();
    }, settings.autoRefreshSec * 1000);
    return () => clearInterval(id);
  }, [mode, settings.autoRefreshSec, refreshPortfolio]);

  const visibleTokens = useMemo(() => {
    return portfolio.tokens.filter((t) => {
      if (selectedChain !== 'all' && t.chain !== selectedChain) return false;
      if (settings.hideDust && t.valueUsd > 0 && t.valueUsd < settings.dustThresholdUsd) {
        return false;
      }
      if (settings.hideDust && t.valueUsd === 0 && t.priceUsd === 0) {
        return false;
      }
      return true;
    });
  }, [portfolio.tokens, selectedChain, settings.hideDust, settings.dustThresholdUsd]);

  const lpPositions = useMemo(() => {
    if (mode === 'demo') {
      return [...customLpPositions, ...DEMO_LP_POSITIONS];
    }
    return customLpPositions;
  }, [mode, customLpPositions]);

  const addLpPosition = useCallback((pos: Omit<LiquidityPosition, 'id'>) => {
    const newPos: LiquidityPosition = {
      ...pos,
      id: `custom-${Date.now()}`,
    };
    setCustomLpPositions((prev) => {
      const next = [newPos, ...prev];
      localStorage.setItem(STORAGE_KEYS.lpPositions, JSON.stringify(next));
      return next;
    });
  }, []);

  const removeLpPosition = useCallback((id: string) => {
    setCustomLpPositions((prev) => {
      const next = prev.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_KEYS.lpPositions, JSON.stringify(next));
      return next;
    });
  }, []);

  const addWatchedWallet = useCallback((address: string, label?: string) => {
    const clean = address.trim();
    if (!isValidEvmAddress(clean)) return false;

    setWatchedWallets((prev) => {
      const exists = prev.some((w) => w.address.toLowerCase() === clean.toLowerCase());
      const next = exists
        ? prev.map((w) =>
            w.address.toLowerCase() === clean.toLowerCase() && label
              ? { ...w, label }
              : w
          )
        : [
            {
              address: clean,
              label: label?.trim() || `Wallet ${prev.length + 1}`,
              addedAt: new Date().toISOString(),
            },
            ...prev,
          ];
      localStorage.setItem(STORAGE_KEYS.watchedWallets, JSON.stringify(next));
      return next;
    });

    setWatchAddress(clean);
    setMode('watch');
    localStorage.setItem(STORAGE_KEYS.activeWatch, clean);
    return true;
  }, []);

  const removeWatchedWallet = useCallback(
    (address: string) => {
      setWatchedWallets((prev) => {
        const next = prev.filter((w) => w.address.toLowerCase() !== address.toLowerCase());
        localStorage.setItem(STORAGE_KEYS.watchedWallets, JSON.stringify(next));
        return next;
      });
      if (watchAddress.toLowerCase() === address.toLowerCase()) {
        setWatchAddress('');
        localStorage.removeItem(STORAGE_KEYS.activeWatch);
        setMode(isConnected && connectedAddress ? 'connected' : 'demo');
      }
    },
    [watchAddress, isConnected, connectedAddress]
  );

  const selectWatchAddress = useCallback((address: string) => {
    if (!isValidEvmAddress(address)) return;
    setWatchAddress(address);
    setMode('watch');
    localStorage.setItem(STORAGE_KEYS.activeWatch, address);
  }, []);

  const activateConnectedWallet = useCallback(() => {
    if (isConnected && connectedAddress) {
      setMode('connected');
      localStorage.removeItem(STORAGE_KEYS.activeWatch);
    }
  }, [isConnected, connectedAddress]);

  const enableDemoMode = useCallback(() => {
    setMode('demo');
    localStorage.removeItem(STORAGE_KEYS.activeWatch);
  }, []);

  const toggleWatchlist = useCallback((coinId: string) => {
    setWatchlistIds((prev) => {
      const next = prev.includes(coinId) ? prev.filter((id) => id !== coinId) : [...prev, coinId];
      localStorage.setItem(STORAGE_KEYS.watchlistIds, JSON.stringify(next));
      return next;
    });
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(next));
      return next;
    });
  }, []);

  const resetLocalData = useCallback(() => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setWatchedWallets(PRESET_WATCH_WALLETS);
    setWatchlistIds(['ethereum', 'uniswap', 'aave', 'aerodrome-finance']);
    setSettings(DEFAULT_SETTINGS);
    setCustomLpPositions([]);
    setWatchAddress('');
    setSelectedChain('all');
    setMode(isConnected && connectedAddress ? 'connected' : 'demo');
  }, [isConnected, connectedAddress]);

  const hideValues = mode === 'demo';
  const mask = useCallback(
    (formatted: string) => (hideValues ? MASKED_VALUE : formatted),
    [hideValues]
  );

  const value: PortfolioContextValue = {
    mode,
    hideValues,
    hydrated,
    mask,
    activeAddress,
    connectedAddress,
    isConnected,
    selectedChain,
    setSelectedChain,
    timeframe,
    setTimeframe,
    portfolio,
    visibleTokens,
    activities,
    lpPositions,
    addLpPosition,
    removeLpPosition,
    isLoadingPortfolio,
    isLoadingActivities,
    portfolioError,
    refreshPortfolio,
    watchedWallets,
    addWatchedWallet,
    removeWatchedWallet,
    selectWatchAddress,
    activateConnectedWallet,
    enableDemoMode,
    watchlistIds,
    toggleWatchlist,
    settings,
    updateSettings,
    resetLocalData,
  };

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
