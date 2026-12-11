'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownUp, Search, Star } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/lib/chains';
import { FALLBACK_MARKET_TOKENS } from '@/lib/demo-data';
import type { MarketToken } from '@/lib/types';
import { usePortfolio } from '@/app/context/portfolio-context';
import { TokenAvatar } from '@/app/components/token-avatar';

function MiniSparkline({ data, positive }: { data: number[]; positive: boolean }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const width = 92;
  const height = 28;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / span) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        fill="none"
        stroke={positive ? '#10b981' : '#ef4444'}
        strokeWidth="1.75"
        points={points}
      />
    </svg>
  );
}

export default function MarketsPage() {
  const { watchlistIds, toggleWatchlist, settings } = usePortfolio();

  const [tokens, setTokens] = useState<MarketToken[]>(FALLBACK_MARKET_TOKENS);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'watchlist' | 'dex'>('all');

  // Swap Estimator
  const [fromSymbol, setFromSymbol] = useState('ETH');
  const [toSymbol, setToSymbol] = useState('UNI');
  const [fromAmount, setFromAmount] = useState('1.5');

  useEffect(() => {
    let active = true;
    fetch('/api/markets')
      .then((r) => r.json())
      .then((d: { tokens?: MarketToken[] }) => {
        if (active && Array.isArray(d.tokens) && d.tokens.length > 0) {
          setTokens(d.tokens);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const ethPrice = useMemo(() => {
    return tokens.find((t) => t.symbol === 'ETH')?.priceUsd ?? 3450;
  }, [tokens]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tokens.filter((t) => {
      if (tab === 'watchlist' && !watchlistIds.includes(t.id)) return false;
      if (tab === 'dex' && !['DEX', 'Lending', 'Yield', 'Perps DEX'].includes(t.category)) {
        return false;
      }
      if (!q) return true;
      return t.name.toLowerCase().includes(q) || t.symbol.toLowerCase().includes(q);
    });
  }, [tokens, tab, watchlistIds, search]);

  const swapEstimate = useMemo(() => {
    const fromToken = tokens.find((t) => t.symbol === fromSymbol) ?? tokens[0];
    const toToken = tokens.find((t) => t.symbol === toSymbol) ?? tokens[1];
    const amt = Math.max(0, Number(fromAmount) || 0);
    const usdVal = amt * (fromToken?.priceUsd ?? 0);
    const feeUsd = usdVal * 0.003; // 0.30% typical DEX pool fee
    const netUsd = Math.max(0, usdVal - feeUsd);
    const outAmt = toToken && toToken.priceUsd > 0 ? netUsd / toToken.priceUsd : 0;
    const rate =
      fromToken && toToken && toToken.priceUsd > 0 ? fromToken.priceUsd / toToken.priceUsd : 0;
    return { usdVal, feeUsd, outAmt, rate };
  }, [tokens, fromSymbol, toSymbol, fromAmount]);

  const flipPair = () => {
    setFromSymbol(toSymbol);
    setToSymbol(fromSymbol);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
      {/* Main Market Screener */}
      <div className="xl:col-span-3 space-y-4">
        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {[
              { key: 'all', label: 'All Tokens' },
              { key: 'watchlist', label: `Watchlist (${watchlistIds.length})` },
              { key: 'dex', label: 'DeFi & DEX' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key as 'all' | 'watchlist' | 'dex')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  tab === item.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/[0.04] text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter market tokens..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-8 pr-3 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-slate-400 bg-white/[0.02]">
                  <th className="py-3.5 px-4 w-10"></th>
                  <th className="py-3.5 px-4">Token</th>
                  <th className="py-3.5 px-4 text-right">Price</th>
                  <th className="py-3.5 px-4 text-right">24h</th>
                  <th className="py-3.5 px-4 text-right">7d</th>
                  <th className="py-3.5 px-4 text-right">Market Cap</th>
                  <th className="py-3.5 px-4 text-right">7d Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {loading && tokens.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      Loading live DEX markets...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500">
                      No tokens match your filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((t) => {
                    const starred = watchlistIds.includes(t.id);
                    return (
                      <tr key={t.id} className="hover:bg-white/[0.03] transition">
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => toggleWatchlist(t.id)}
                            className="cursor-pointer text-slate-500 hover:text-amber-400 transition"
                            title={starred ? 'Remove from watchlist' : 'Add to watchlist'}
                          >
                            <Star
                              className={`w-4 h-4 ${
                                starred ? 'fill-amber-400 text-amber-400' : ''
                              }`}
                            />
                          </button>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <TokenAvatar src={t.image} symbol={t.symbol} size={30} />
                            <div>
                              <div className="font-semibold text-white text-sm">{t.symbol}</div>
                              <div className="text-[11px] text-slate-400">
                                {t.name} • {t.category}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right tabular-nums font-semibold text-white text-sm">
                          {formatCurrency(t.priceUsd, settings.currency, ethPrice)}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right tabular-nums font-medium ${
                            t.change24h >= 0 ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {formatPercent(t.change24h)}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right tabular-nums font-medium ${
                            t.change7d >= 0 ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {formatPercent(t.change7d)}
                        </td>
                        <td className="py-3.5 px-4 text-right tabular-nums text-slate-300">
                          ${(t.marketCap / 1_000_000_000).toFixed(2)}B
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex justify-end">
                            <MiniSparkline data={t.sparkline} positive={t.change7d >= 0} />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quick DEX Swap Estimator */}
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-white">DEX Swap Estimator</h2>
            <p className="text-[11px] text-slate-400">
              Live spot conversion & 0.30% AMM fee preview
            </p>
          </div>

          <div className="space-y-2">
            <div className="rounded-xl bg-black/35 border border-white/10 p-3 space-y-2">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Pay</span>
                <span>≈ {formatCurrency(swapEstimate.usdVal, settings.currency, ethPrice)}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={fromAmount}
                  onChange={(e) => setFromAmount(e.target.value)}
                  className="w-full bg-transparent text-lg font-bold tabular-nums text-white focus:outline-none"
                />
                <select
                  value={fromSymbol}
                  onChange={(e) => setFromSymbol(e.target.value)}
                  className="h-8 px-2 rounded-lg bg-[#151c2c] border border-white/10 text-xs font-semibold text-white"
                >
                  {tokens.map((t) => (
                    <option key={t.id} value={t.symbol}>
                      {t.symbol}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-center -my-1">
              <button
                type="button"
                onClick={flipPair}
                className="p-2 rounded-full bg-[#151c2c] border border-white/15 text-slate-300 hover:text-white transition cursor-pointer"
                title="Swap direction"
              >
                <ArrowDownUp className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-xl bg-black/35 border border-white/10 p-3 space-y-2">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Receive (est.)</span>
                <span>0.30% LP fee</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-full text-lg font-bold tabular-nums text-emerald-400">
                  {swapEstimate.outAmt.toFixed(4)}
                </div>
                <select
                  value={toSymbol}
                  onChange={(e) => setToSymbol(e.target.value)}
                  className="h-8 px-2 rounded-lg bg-[#151c2c] border border-white/10 text-xs font-semibold text-white"
                >
                  {tokens.map((t) => (
                    <option key={t.id} value={t.symbol}>
                      {t.symbol}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.02] border border-white/5 p-3 space-y-1.5 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-400">Spot Rate</span>
              <span className="text-slate-200">
                1 {fromSymbol} = {swapEstimate.rate.toFixed(4)} {toSymbol}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Est. Pool Fee</span>
              <span className="text-slate-300">
                {formatCurrency(swapEstimate.feeUsd, settings.currency, ethPrice)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
