'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Coins,
  Layers,
  Repeat,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  SUPPORTED_CHAINS,
  formatCurrency,
  formatPercent,
  formatTokenAmount,
} from '@/lib/chains';
import { Skeleton } from '@/components/ui/skeleton';
import { usePortfolio } from './context/portfolio-context';
import { PortfolioChart } from './components/portfolio-chart';
import { AllocationChart } from './components/allocation-chart';
import { ChainBadge, TokenAvatar } from './components/token-avatar';

export default function OverviewPage() {
  const {
    portfolio,
    visibleTokens,
    selectedChain,
    activities,
    lpPositions,
    settings,
    isLoadingPortfolio,
    mask,
    hideValues,
  } = usePortfolio();

  const ethPrice = useMemo(() => {
    const eth = portfolio.tokens.find((t) => t.symbol === 'ETH' && t.priceUsd > 0);
    return eth?.priceUsd ?? 3450;
  }, [portfolio.tokens]);

  const filteredStats = useMemo(() => {
    if (selectedChain === 'all') {
      return {
        totalValueUsd: portfolio.totalValueUsd,
        change24hUsd: portfolio.change24hUsd,
        change24hPct: portfolio.change24hPct,
        nativeEthBalance: portfolio.nativeEthBalance,
        nativeEthValueUsd: portfolio.nativeEthValueUsd,
        tokenCount: visibleTokens.length,
        stablecoinValueUsd: portfolio.stablecoinValueUsd,
        stablecoinPct: portfolio.stablecoinPct,
      };
    }

    const chainTokens = visibleTokens;
    const isTestnet = SUPPORTED_CHAINS[selectedChain]?.isTestnet;
    const totalValueUsd = isTestnet ? 0 : chainTokens.reduce((s, t) => s + t.valueUsd, 0);
    const change24hUsd = isTestnet
      ? 0
      : chainTokens.reduce((s, t) => {
          const denom = 1 + t.change24h / 100;
          const prev = denom > 0 ? t.valueUsd / denom : t.valueUsd;
          return s + (t.valueUsd - prev);
        }, 0);
    const prev = totalValueUsd - change24hUsd;
    const change24hPct = prev > 0 ? (change24hUsd / prev) * 100 : 0;
    const native = chainTokens.find((t) => t.contractAddress === 'native');
    const stableUsd = isTestnet
      ? 0
      : chainTokens
          .filter((t) => t.category === 'stablecoin')
          .reduce((s, t) => s + t.valueUsd, 0);

    return {
      totalValueUsd,
      change24hUsd,
      change24hPct,
      nativeEthBalance: native?.balance ?? 0,
      nativeEthValueUsd: isTestnet ? 0 : native?.valueUsd ?? 0,
      tokenCount: chainTokens.length,
      stablecoinValueUsd: stableUsd,
      stablecoinPct: totalValueUsd > 0 ? (stableUsd / totalValueUsd) * 100 : 0,
    };
  }, [portfolio, visibleTokens, selectedChain]);

  const lpSummary = useMemo(() => {
    const totalLiquidity = lpPositions.reduce((s, p) => s + p.liquidityUsd, 0);
    const unclaimedFees = lpPositions.reduce((s, p) => s + p.unclaimedFeesUsd, 0);
    const weightedApy =
      totalLiquidity > 0
        ? lpPositions.reduce((s, p) => s + p.apy * p.liquidityUsd, 0) / totalLiquidity
        : 0;
    return { totalLiquidity, unclaimedFees, weightedApy };
  }, [lpPositions]);

  const topHoldings = visibleTokens.slice(0, 5);
  const recentActivities = activities.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Net Worth</span>
            <Wallet className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-white">
            {isLoadingPortfolio ? (
              <Skeleton className="h-8 w-36" />
            ) : (
              mask(formatCurrency(filteredStats.totalValueUsd, settings.currency, ethPrice))
            )}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            {filteredStats.change24hUsd >= 0 ? (
              <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                <TrendingUp className="w-3.5 h-3.5" />
                {mask(formatPercent(filteredStats.change24hPct))}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-red-400 font-medium">
                <TrendingDown className="w-3.5 h-3.5" />
                {mask(formatPercent(filteredStats.change24hPct))}
              </span>
            )}
            <span className="text-slate-500">
              ({mask(formatCurrency(Math.abs(filteredStats.change24hUsd), settings.currency, ethPrice))} 24h)
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Native Gas Balance</span>
            <Coins className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-white">
            {mask(formatTokenAmount(filteredStats.nativeEthBalance))}{' '}
            <span className="text-sm font-semibold text-slate-400">
              {selectedChain !== 'all' ? SUPPORTED_CHAINS[selectedChain].symbol : 'ETH'}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-400 tabular-nums">
            ≈ {mask(formatCurrency(filteredStats.nativeEthValueUsd, settings.currency, ethPrice))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tracked Assets</span>
            <Layers className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-white">
            {mask(String(filteredStats.tokenCount))}
          </div>
          <div className="mt-2 text-xs text-slate-400">
            {hideValues
              ? 'Connect a wallet to see your assets'
              : `Across ${portfolio.chainBreakdown.length || 1} active ${
                  portfolio.chainBreakdown.length === 1 ? 'network' : 'networks'
                }`}
          </div>
        </div>

        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Stablecoin Reserve</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-white">
            {mask(formatCurrency(filteredStats.stablecoinValueUsd, settings.currency, ethPrice))}
          </div>
          <div className="mt-2 text-xs text-slate-400 tabular-nums">
            {mask(`${filteredStats.stablecoinPct.toFixed(1)}%`)} dry powder ratio
          </div>
        </div>
      </div>

      {/* Main Chart + Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <PortfolioChart baseValueUsd={filteredStats.totalValueUsd} />
        </div>
        <div>
          <AllocationChart
            tokens={visibleTokens}
            chainBreakdown={portfolio.chainBreakdown}
            ethPrice={ethPrice}
          />
        </div>
      </div>

      {/* Bottom 2-Column Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Holdings Preview */}
        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Top Holdings</h2>
              <p className="text-[11px] text-slate-400">Ranked by current USD value</p>
            </div>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {topHoldings.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No tokens found for this wallet and chain filter.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {topHoldings.map((token) => (
                <div
                  key={token.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <TokenAvatar src={token.logo} symbol={token.symbol} size={34} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white truncate">
                          {token.symbol}
                        </span>
                        <ChainBadge chain={token.chain} />
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {mask(formatTokenAmount(token.balance))} {token.symbol}
                      </div>
                    </div>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <div className="text-sm font-semibold text-white">
                      {mask(formatCurrency(token.valueUsd, settings.currency, ethPrice))}
                    </div>
                    <div
                      className={`text-xs ${
                        token.change24h >= 0 ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {formatPercent(token.change24h)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: DeFi Summary + Recent Activity */}
        <div className="space-y-5">
          {/* DeFi LP Banner Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0e1525] to-[#0d111a] border border-blue-500/20 p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-white">DeFi & Liquidity Pools</h2>
                <p className="text-[11px] text-slate-400">
                  {lpPositions.length} tracked LP positions
                </p>
              </div>
              <Link
                href="/defi"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
              >
                Manage LP <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div>
                <div className="text-[11px] text-slate-400">LP Liquidity</div>
                <div className="text-base font-bold tabular-nums text-white mt-0.5">
                  {mask(formatCurrency(lpSummary.totalLiquidity, settings.currency, ethPrice))}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Unclaimed Fees</div>
                <div className="text-base font-bold tabular-nums text-emerald-400 mt-0.5">
                  {mask(formatCurrency(lpSummary.unclaimedFees, settings.currency, ethPrice))}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Weighted APY</div>
                <div className="text-base font-bold tabular-nums text-cyan-300 mt-0.5">
                  {lpSummary.weightedApy.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-white">Recent On-Chain Activity</h2>
              <Link
                href="/activity"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
              >
                Full log <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentActivities.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                No recent transactions detected on supported networks.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {recentActivities.map((act) => (
                  <a
                    key={act.id}
                    href={act.explorerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 flex items-center justify-between gap-3 hover:bg-white/[0.02] rounded-lg px-1 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          act.type === 'swap'
                            ? 'bg-blue-500/15 text-blue-400'
                            : act.type === 'receive'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : act.type === 'lp'
                                ? 'bg-purple-500/15 text-purple-400'
                                : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {act.type === 'swap' ? (
                          <Repeat className="w-3.5 h-3.5" />
                        ) : act.type === 'receive' ? (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        ) : act.type === 'lp' ? (
                          <Layers className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white truncate">
                          {act.asset}{' '}
                          <span className="text-slate-400 font-normal">
                            • {act.counterpartyLabel ?? act.type.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {SUPPORTED_CHAINS[act.chain]?.shortName} • Block #{act.blockNum}
                        </div>
                      </div>
                    </div>
                    <div className="text-right text-xs tabular-nums shrink-0">
                      <div className="font-medium text-slate-200">
                        {mask(formatTokenAmount(act.amount))}
                      </div>
                      {act.valueUsd !== undefined && (
                        <div className="text-[11px] text-slate-500">
                          {mask(formatCurrency(act.valueUsd, settings.currency, ethPrice))}
                        </div>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
