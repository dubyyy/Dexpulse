'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ExternalLink,
  Layers,
  Repeat,
  Search,
} from 'lucide-react';
import {
  formatCurrency,
  formatTokenAmount,
  shortenAddress,
} from '@/lib/chains';
import type { ActivityType } from '@/lib/types';
import { usePortfolio } from '@/app/context/portfolio-context';
import { TableSkeletonRows } from '@/components/ui/skeleton';
import { ChainBadge } from '@/app/components/token-avatar';

const TYPE_FILTERS: { key: 'all' | ActivityType; label: string }[] = [
  { key: 'all', label: 'All Activity' },
  { key: 'swap', label: 'DEX Swaps' },
  { key: 'receive', label: 'Received' },
  { key: 'send', label: 'Sent' },
  { key: 'lp', label: 'Liquidity' },
];

export default function ActivityPage() {
  const { activities, selectedChain, isLoadingActivities, settings, portfolio, mask } = usePortfolio();
  const [typeFilter, setTypeFilter] = useState<'all' | ActivityType>('all');
  const [search, setSearch] = useState('');

  const ethPrice = useMemo(() => {
    const eth = portfolio.tokens.find((t) => t.symbol === 'ETH' && t.priceUsd > 0);
    return eth?.priceUsd ?? 3450;
  }, [portfolio.tokens]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((act) => {
      if (selectedChain !== 'all' && act.chain !== selectedChain) return false;
      if (typeFilter !== 'all' && act.type !== typeFilter) return false;
      if (!q) return true;
      return (
        act.asset.toLowerCase().includes(q) ||
        act.hash.toLowerCase().includes(q) ||
        (act.counterpartyLabel ?? '').toLowerCase().includes(q)
      );
    });
  }, [activities, selectedChain, typeFilter, search]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by asset, tx hash, or DEX router..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {TYPE_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setTypeFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  typeFilter === f.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-slate-400 bg-white/[0.02]">
                <th className="py-3.5 px-4 font-semibold">Type</th>
                <th className="py-3.5 px-4 font-semibold">Asset / Route</th>
                <th className="py-3.5 px-4 font-semibold">Network</th>
                <th className="py-3.5 px-4 font-semibold text-right">Amount</th>
                <th className="py-3.5 px-4 font-semibold">Tx Hash</th>
                <th className="py-3.5 px-4 font-semibold text-right">Time</th>
                <th className="py-3.5 px-4 font-semibold text-right">Explorer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-xs">
              {isLoadingActivities ? (
                <TableSkeletonRows cols={7} />
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No matching transactions found.
                  </td>
                </tr>
              ) : (
                filtered.map((act) => (
                  <tr key={act.id} className="hover:bg-white/[0.03] transition">
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium capitalize ${
                          act.type === 'swap'
                            ? 'bg-blue-500/15 text-blue-300'
                            : act.type === 'receive'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : act.type === 'lp'
                                ? 'bg-purple-500/15 text-purple-300'
                                : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {act.type === 'swap' ? (
                          <Repeat className="w-3 h-3" />
                        ) : act.type === 'receive' ? (
                          <ArrowDownLeft className="w-3 h-3" />
                        ) : act.type === 'lp' ? (
                          <Layers className="w-3 h-3" />
                        ) : (
                          <ArrowUpRight className="w-3 h-3" />
                        )}
                        {act.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{act.asset}</div>
                      {act.counterpartyLabel && (
                        <div className="text-[11px] text-slate-400">{act.counterpartyLabel}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <ChainBadge chain={act.chain} />
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums">
                      <div className="font-semibold text-white">
                        {mask(formatTokenAmount(act.amount))}
                      </div>
                      {act.valueUsd !== undefined && (
                        <div className="text-[11px] text-slate-400">
                          {mask(formatCurrency(act.valueUsd, settings.currency, ethPrice))}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {shortenAddress(act.hash, 6)}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-400 whitespace-nowrap">
                      {new Date(act.timestamp).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <a
                        href={act.explorerUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium"
                      >
                        View <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
