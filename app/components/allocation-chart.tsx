'use client';

import React, { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '@/lib/chains';
import type { ChainBreakdown, TokenHolding } from '@/lib/types';
import { usePortfolio } from '@/app/context/portfolio-context';

const SLICE_COLORS = ['#3b82f6', '#10b981', '#06b6d4', '#8b5cf6', '#f59e0b', '#64748b'];

export function AllocationChart({
  tokens,
  chainBreakdown,
  ethPrice,
}: {
  tokens: TokenHolding[];
  chainBreakdown: ChainBreakdown[];
  ethPrice: number;
}) {
  const { settings, mask } = usePortfolio();
  const [view, setView] = useState<'tokens' | 'chains'>('tokens');

  const data = useMemo(() => {
    if (view === 'chains') {
      return chainBreakdown
        .filter((c) => c.valueUsd > 0)
        .map((c) => ({
          name: c.name,
          value: c.valueUsd,
          pct: c.pct,
          color: c.color,
        }));
    }

    const priced = tokens.filter((t) => t.valueUsd > 0);
    const total = priced.reduce((s, t) => s + t.valueUsd, 0);
    if (total <= 0) return [];

    const top = priced.slice(0, 5).map((t, idx) => ({
      name: t.symbol,
      value: t.valueUsd,
      pct: (t.valueUsd / total) * 100,
      color: SLICE_COLORS[idx % SLICE_COLORS.length],
    }));

    const rest = priced.slice(5);
    const restVal = rest.reduce((s, t) => s + t.valueUsd, 0);
    if (restVal > 0) {
      top.push({
        name: 'Other',
        value: restVal,
        pct: (restVal / total) * 100,
        color: SLICE_COLORS[5],
      });
    }
    return top;
  }, [view, tokens, chainBreakdown]);

  return (
    <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Allocation</h2>
          <p className="text-[11px] text-slate-400">Distribution by USD weight</p>
        </div>
        <div className="flex items-center bg-black/30 rounded-lg p-0.5 border border-white/10">
          <button
            type="button"
            onClick={() => setView('tokens')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
              view === 'tokens' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Tokens
          </button>
          <button
            type="button"
            onClick={() => setView('chains')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
              view === 'chains' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Chains
          </button>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-xs text-slate-500 min-h-[220px]">
          No priced holdings in current filter.
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between">
          <div className="h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={76}
                  paddingAngle={2}
                  stroke="none"
                >
                  {data.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f1522',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value: number) =>
                    mask(formatCurrency(Number(value), settings.currency, ethPrice))
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-2">
            {data.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-slate-200 font-medium truncate">{item.name}</span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="text-slate-400">
                    {mask(formatCurrency(item.value, settings.currency, ethPrice))}
                  </span>
                  <span className="text-slate-200 font-semibold w-12 text-right">
                    {mask(`${item.pct.toFixed(1)}%`)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
