'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Coins,
  Layers,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatCurrency } from '@/lib/chains';
import { FALLBACK_DEX_POOLS } from '@/lib/demo-data';
import type { ChainKey, DexPool } from '@/lib/types';
import { usePortfolio } from '@/app/context/portfolio-context';
import { ChainBadge } from '@/app/components/token-avatar';

export default function DefiPage() {
  const { lpPositions, addLpPosition, removeLpPosition, settings, portfolio, mask } = usePortfolio();

  const [pools, setPools] = useState<DexPool[]>(FALLBACK_DEX_POOLS);
  const [poolSearch, setPoolSearch] = useState('');
  const [poolChain, setPoolChain] = useState('All');
  const [loadingPools, setLoadingPools] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Add LP form state
  const [formProtocol, setFormProtocol] = useState('Uniswap v3');
  const [formChain, setFormChain] = useState<ChainKey>('ethereum');
  const [formPair, setFormPair] = useState('ETH / USDC');
  const [formLiquidity, setFormLiquidity] = useState('10000');
  const [formApy, setFormApy] = useState('22.5');
  const [formFees, setFormFees] = useState('145');

  // Impermanent Loss Calculator state
  const [ilDepositUsd, setIlDepositUsd] = useState(10000);
  const [tokenAChange, setTokenAChange] = useState(25);
  const [tokenBChange, setTokenBChange] = useState(0);

  const ethPrice = useMemo(() => {
    const eth = portfolio.tokens.find((t) => t.symbol === 'ETH' && t.priceUsd > 0);
    return eth?.priceUsd ?? 3450;
  }, [portfolio.tokens]);

  useEffect(() => {
    let active = true;
    fetch('/api/dex-pools')
      .then((r) => r.json())
      .then((d: { pools?: DexPool[] }) => {
        if (active && Array.isArray(d.pools) && d.pools.length > 0) {
          setPools(d.pools);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingPools(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => {
    const totalLiquidity = lpPositions.reduce((s, p) => s + p.liquidityUsd, 0);
    const totalFees = lpPositions.reduce((s, p) => s + p.unclaimedFeesUsd, 0);
    const totalPnl = lpPositions.reduce((s, p) => s + p.pnlUsd, 0);
    const inRangeCount = lpPositions.filter((p) => p.inRange).length;
    const weightedApy =
      totalLiquidity > 0
        ? lpPositions.reduce((s, p) => s + p.apy * p.liquidityUsd, 0) / totalLiquidity
        : 0;
    return { totalLiquidity, totalFees, totalPnl, inRangeCount, weightedApy };
  }, [lpPositions]);

  // Classic 50/50 Uniswap v2/full-range IL formula
  const ilCalc = useMemo(() => {
    const rA = Math.max(0.01, 1 + tokenAChange / 100);
    const rB = Math.max(0.01, 1 + tokenBChange / 100);
    const priceRatio = rA / rB;
    const ilFactor = (2 * Math.sqrt(priceRatio)) / (1 + priceRatio) - 1;
    const hodlValue = ilDepositUsd * 0.5 * (rA + rB);
    const lpValue = hodlValue * (1 + ilFactor);
    const ilUsd = lpValue - hodlValue;
    return {
      ilPct: ilFactor * 100,
      hodlValue,
      lpValue,
      ilUsd,
    };
  }, [ilDepositUsd, tokenAChange, tokenBChange]);

  const filteredPools = useMemo(() => {
    const q = poolSearch.trim().toLowerCase();
    return pools.filter((p) => {
      if (poolChain !== 'All' && p.chain !== poolChain) return false;
      if (!q) return true;
      return (
        p.symbol.toLowerCase().includes(q) ||
        p.protocol.toLowerCase().includes(q) ||
        p.chain.toLowerCase().includes(q)
      );
    });
  }, [pools, poolSearch, poolChain]);

  const handleAddPosition = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = formPair.split('/').map((s) => s.trim());
    const liq = Math.max(1, Number(formLiquidity) || 1000);
    const apy = Math.max(0, Number(formApy) || 0);
    const fees = Math.max(0, Number(formFees) || 0);

    addLpPosition({
      protocol: formProtocol,
      chain: formChain,
      pair: formPair,
      token0Symbol: parts[0] || 'TOKEN0',
      token1Symbol: parts[1] || 'USDC',
      feeTier: '0.30%',
      liquidityUsd: liq,
      unclaimedFeesUsd: fees,
      apy,
      inRange: true,
      rangeMin: 0.85,
      rangeMax: 1.15,
      currentPrice: 1.0,
      pnlUsd: fees,
      pnlPct: (fees / liq) * 100,
    });
    setAddModalOpen(false);
  };

  const prefillFromPool = (pool: DexPool) => {
    const chainMap: Record<string, ChainKey> = {
      Ethereum: 'ethereum',
      Base: 'base',
      Arbitrum: 'arbitrum',
      Optimism: 'optimism',
      Polygon: 'polygon',
    };
    setFormProtocol(pool.protocol);
    setFormChain(chainMap[pool.chain] ?? 'ethereum');
    setFormPair(pool.symbol.replace('-', ' / '));
    setFormApy(pool.apy.toFixed(1));
    setAddModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total LP Value</span>
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-white">
            {mask(formatCurrency(summary.totalLiquidity, settings.currency, ethPrice))}
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            {summary.inRangeCount} of {lpPositions.length} positions in range
          </div>
        </div>

        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Unclaimed Fees</span>
            <Coins className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-emerald-400">
            {mask(formatCurrency(summary.totalFees, settings.currency, ethPrice))}
          </div>
          <div className="mt-1.5 text-xs text-slate-400">Ready to harvest on-chain</div>
        </div>

        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Weighted Pool APY</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-cyan-300">
            {summary.weightedApy.toFixed(2)}%
          </div>
          <div className="mt-1.5 text-xs text-slate-400">Annualized fee + reward yield</div>
        </div>

        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Net LP PnL</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <div
            className={`mt-2 text-2xl font-bold tabular-nums ${
              summary.totalPnl >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {summary.totalPnl >= 0 ? '+' : ''}
            {mask(formatCurrency(summary.totalPnl, settings.currency, ethPrice))}
          </div>
          <div className="mt-1.5 text-xs text-slate-400">Fees minus impermanent loss</div>
        </div>
      </div>

      {/* Positions + IL Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">Active LP Positions</h2>
              <p className="text-[11px] text-slate-400">
                Concentrated liquidity ranges and accrued fee yield
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Position
            </button>
          </div>

          {lpPositions.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-white/10 rounded-xl">
              No LP positions tracked for this wallet yet. Click &quot;Add Position&quot; or pick a pool below.
            </div>
          ) : (
            <div className="space-y-3">
              {lpPositions.map((pos) => {
                const span = pos.rangeMax - pos.rangeMin;
                const pctInBar =
                  span > 0
                    ? Math.max(4, Math.min(96, ((pos.currentPrice - pos.rangeMin) / span) * 100))
                    : 50;
                const isCustom = pos.id.startsWith('custom-');

                return (
                  <div
                    key={pos.id}
                    className="rounded-xl bg-white/[0.025] border border-white/[0.07] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-white">{pos.pair}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/10">
                          {pos.protocol} • {pos.feeTier}
                        </span>
                        <ChainBadge chain={pos.chain} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                            pos.inRange
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/25'
                          }`}
                        >
                          {pos.inRange ? 'In Range' : 'Out of Range'}
                        </span>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => removeLpPosition(pos.id)}
                            className="p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                            title="Remove position"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                      <div>
                        <div className="text-slate-400">Liquidity</div>
                        <div className="font-semibold text-white mt-0.5">
                          {mask(formatCurrency(pos.liquidityUsd, settings.currency, ethPrice))}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">Unclaimed Fees</div>
                        <div className="font-semibold text-emerald-400 mt-0.5">
                          {mask(formatCurrency(pos.unclaimedFeesUsd, settings.currency, ethPrice))}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">Est. APY</div>
                        <div className="font-semibold text-cyan-300 mt-0.5">
                          {pos.apy.toFixed(1)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">Net PnL</div>
                        <div
                          className={`font-semibold mt-0.5 ${
                            pos.pnlUsd >= 0 ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {pos.pnlUsd >= 0 ? '+' : ''}
                          {mask(formatCurrency(pos.pnlUsd, settings.currency, ethPrice))}
                        </div>
                      </div>
                    </div>

                    {/* Price range bar */}
                    <div className="pt-1">
                      <div className="flex justify-between text-[10px] text-slate-500 mb-1 tabular-nums">
                        <span>Min: {pos.rangeMin}</span>
                        <span className="text-slate-300">Current: {pos.currentPrice}</span>
                        <span>Max: {pos.rangeMax}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 relative overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            pos.inRange ? 'bg-emerald-500/40' : 'bg-amber-500/30'
                          }`}
                          style={{ width: '100%' }}
                        />
                        <div
                          className={`w-2 h-2 rounded-full absolute top-1/2 -translate-y-1/2 -translate-x-1/2 ${
                            pos.inRange ? 'bg-emerald-300' : 'bg-amber-300'
                          }`}
                          style={{ left: `${pos.inRange ? pctInBar : 5}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Impermanent Loss Calculator */}
        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-cyan-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">Impermanent Loss Simulator</h2>
              <p className="text-[11px] text-slate-400">50/50 LP vs HODL projection</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Initial Deposit (USD)</label>
              <input
                type="number"
                min={100}
                value={ilDepositUsd}
                onChange={(e) => setIlDepositUsd(Math.max(0, Number(e.target.value)))}
                className="w-full h-9 px-3 rounded-lg bg-black/40 border border-white/10 text-white tabular-nums focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-400">Token A Price Change</span>
                <span className="font-semibold text-white tabular-nums">
                  {tokenAChange > 0 ? '+' : ''}
                  {tokenAChange}%
                </span>
              </div>
              <input
                type="range"
                min={-80}
                max={300}
                value={tokenAChange}
                onChange={(e) => setTokenAChange(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-400">Token B Price Change</span>
                <span className="font-semibold text-white tabular-nums">
                  {tokenBChange > 0 ? '+' : ''}
                  {tokenBChange}%
                </span>
              </div>
              <input
                type="range"
                min={-80}
                max={300}
                value={tokenBChange}
                onChange={(e) => setTokenBChange(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>
          </div>

          <div className="rounded-xl bg-black/30 border border-white/10 p-3.5 space-y-2 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-400">HODL Value</span>
              <span className="text-slate-200 font-medium">
                {formatCurrency(ilCalc.hodlValue, settings.currency, ethPrice)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">LP Position Value</span>
              <span className="text-white font-semibold">
                {formatCurrency(ilCalc.lpValue, settings.currency, ethPrice)}
              </span>
            </div>
            <div className="border-t border-white/10 pt-2 flex justify-between">
              <span className="text-slate-400">Impermanent Loss</span>
              <span className="text-amber-300 font-bold">
                {ilCalc.ilPct.toFixed(2)}% ({formatCurrency(ilCalc.ilUsd, settings.currency, ethPrice)})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Live DEX Pool Explorer */}
      <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Live DEX Yield & Pool Explorer</h2>
            <p className="text-[11px] text-slate-400">
              Top liquidity pools by TVL across major EVM DEXs (DefiLlama)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search pair or protocol..."
                value={poolSearch}
                onChange={(e) => setPoolSearch(e.target.value)}
                className="h-8 pl-8 pr-3 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <select
              value={poolChain}
              onChange={(e) => setPoolChain(e.target.value)}
              className="h-8 rounded-lg bg-black/40 border border-white/10 px-2.5 text-xs text-slate-200 focus:outline-none"
            >
              <option value="All">All Chains</option>
              <option value="Ethereum">Ethereum</option>
              <option value="Base">Base</option>
              <option value="Arbitrum">Arbitrum</option>
              <option value="Optimism">Optimism</option>
              <option value="Polygon">Polygon</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 px-3">Pool</th>
                <th className="py-2.5 px-3">Protocol</th>
                <th className="py-2.5 px-3">Chain</th>
                <th className="py-2.5 px-3 text-right">TVL</th>
                <th className="py-2.5 px-3 text-right">Total APY</th>
                <th className="py-2.5 px-3 text-right">IL Risk</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-xs">
              {loadingPools ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Loading live pool yields...
                  </td>
                </tr>
              ) : (
                filteredPools.slice(0, 15).map((pool) => (
                  <tr key={pool.poolId} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3 font-semibold text-white">{pool.symbol}</td>
                    <td className="py-3 px-3 text-slate-300 capitalize">
                      {pool.protocol.replace(/-/g, ' ')}
                    </td>
                    <td className="py-3 px-3 text-slate-300">{pool.chain}</td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-200">
                      ${(pool.tvlUsd / 1_000_000).toFixed(2)}M
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums font-semibold text-emerald-400">
                      {pool.apy.toFixed(2)}%
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400 uppercase">
                      {pool.ilRisk ?? 'n/a'}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => prefillFromPool(pool)}
                        className="px-2.5 py-1 rounded-md bg-blue-600/20 hover:bg-blue-600/35 text-blue-300 font-medium transition cursor-pointer"
                      >
                        Track
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Custom LP Dialog */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="bg-[#0d111a] border border-white/10 text-slate-100 max-w-md">
          <DialogHeader>
            <DialogTitle>Track Custom LP Position</DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Add a DEX liquidity position to monitor alongside your portfolio.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddPosition} className="space-y-3 mt-2 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Protocol</label>
                <input
                  value={formProtocol}
                  onChange={(e) => setFormProtocol(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-black/40 border border-white/10 text-white"
                  required
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Chain</label>
                <select
                  value={formChain}
                  onChange={(e) => setFormChain(e.target.value as ChainKey)}
                  className="w-full h-9 px-3 rounded-lg bg-black/40 border border-white/10 text-white"
                >
                  <option value="ethereum">Ethereum</option>
                  <option value="base">Base</option>
                  <option value="arbitrum">Arbitrum</option>
                  <option value="optimism">Optimism</option>
                  <option value="polygon">Polygon</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Token Pair</label>
              <input
                value={formPair}
                onChange={(e) => setFormPair(e.target.value)}
                placeholder="e.g. ETH / USDC"
                className="w-full h-9 px-3 rounded-lg bg-black/40 border border-white/10 text-white"
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Liquidity ($)</label>
                <input
                  type="number"
                  value={formLiquidity}
                  onChange={(e) => setFormLiquidity(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-black/40 border border-white/10 text-white"
                  required
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">APY (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formApy}
                  onChange={(e) => setFormApy(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-black/40 border border-white/10 text-white"
                  required
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Fees ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formFees}
                  onChange={(e) => setFormFees(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-black/40 border border-white/10 text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition cursor-pointer"
            >
              Save LP Position
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
