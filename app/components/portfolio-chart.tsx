'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/lib/chains';
import { generatePortfolioChart } from '@/lib/demo-data';
import type { ChartPoint, Timeframe } from '@/lib/types';
import { usePortfolio } from '@/app/context/portfolio-context';

const TIMEFRAMES: Timeframe[] = ['1H', '24H', '7D', '1M', '1Y'];

export function PortfolioChart({ baseValueUsd }: { baseValueUsd: number }) {
  const { timeframe, setTimeframe, settings, portfolio, mask } = usePortfolio();
  const [points, setPoints] = useState<ChartPoint[]>(() =>
    generatePortfolioChart(baseValueUsd, timeframe)
  );
  const [showBenchmark, setShowBenchmark] = useState(false);
  const [loading, setLoading] = useState(false);

  const ethPrice = useMemo(() => {
    const eth = portfolio.tokens.find((t) => t.symbol === 'ETH' && t.priceUsd > 0);
    return eth?.priceUsd ?? 3450;
  }, [portfolio.tokens]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/market-chart?timeframe=${timeframe}&baseValue=${encodeURIComponent(
            baseValueUsd.toFixed(2)
          )}`
        );
        if (!res.ok) throw new Error('Chart fetch failed');
        const json = (await res.json()) as { points?: ChartPoint[] };
        if (active && Array.isArray(json.points) && json.points.length > 0) {
          setPoints(json.points);
        }
      } catch {
        if (active) {
          setPoints(generatePortfolioChart(baseValueUsd, timeframe));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [timeframe, baseValueUsd]);

  const firstVal = points[0]?.valueUsd ?? baseValueUsd;
  const lastVal = points[points.length - 1]?.valueUsd ?? baseValueUsd;
  const deltaUsd = lastVal - firstVal;
  const deltaPct = firstVal > 0 ? (deltaUsd / firstVal) * 100 : 0;
  const isPositive = deltaUsd >= 0;

  return (
    <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5 flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="text-xs font-medium text-slate-400">Portfolio Performance</div>
          <div className="flex items-baseline gap-2.5 mt-1">
            <span className="text-2xl font-bold tabular-nums text-white">
              {mask(formatCurrency(baseValueUsd, settings.currency, ethPrice))}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                isPositive
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-red-500/15 text-red-400'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {mask(formatPercent(deltaPct))} ({timeframe})
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBenchmark((s) => !s)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
              showBenchmark
                ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                : 'bg-white/[0.03] text-slate-400 border-white/10 hover:text-white'
            }`}
          >
            vs ETH
          </button>
          <div className="flex items-center bg-black/30 rounded-lg p-0.5 border border-white/10">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                  timeframe === tf
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={`h-[260px] w-full transition-opacity ${loading ? 'opacity-60' : 'opacity-100'}`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity={0.32} />
                <stop offset="100%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={28}
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={64}
              tickFormatter={(v: number) =>
                mask(v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toFixed(0)}`)
              }
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f1522',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '12px',
                fontSize: '12px',
                color: '#f8fafc',
              }}
              formatter={(value: number, name: string) => [
                mask(formatCurrency(Number(value), settings.currency, ethPrice)),
                name === 'ethBenchmarkUsd' ? 'ETH Benchmark' : 'Portfolio',
              ]}
            />
            <Area
              type="monotone"
              dataKey="valueUsd"
              stroke={isPositive ? '#10b981' : '#ef4444'}
              strokeWidth={2}
              fill="url(#portfolioGrad)"
              activeDot={{ r: 5 }}
            />
            {showBenchmark && (
              <Area
                type="monotone"
                dataKey="ethBenchmarkUsd"
                stroke="#38bdf8"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fill="none"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
