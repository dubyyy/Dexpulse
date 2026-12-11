'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Check,
  Copy,
  Download,
  ExternalLink,
  Filter,
  Search,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  SUPPORTED_CHAINS,
  formatCurrency,
  formatPercent,
  formatTokenAmount,
  shortenAddress,
} from '@/lib/chains';
import type { TokenCategory, TokenHolding } from '@/lib/types';
import { usePortfolio } from '@/app/context/portfolio-context';
import { TableSkeletonRows } from '@/components/ui/skeleton';
import { ChainBadge, TokenAvatar } from '@/app/components/token-avatar';

type SortField = 'valueUsd' | 'balance' | 'priceUsd' | 'change24h' | 'weightPct';

const CATEGORIES: { key: 'all' | TokenCategory; label: string }[] = [
  { key: 'all', label: 'All Assets' },
  { key: 'native', label: 'Native' },
  { key: 'bluechip', label: 'Blue Chips' },
  { key: 'defi', label: 'DeFi / DEX' },
  { key: 'stablecoin', label: 'Stablecoins' },
  { key: 'other', label: 'Other' },
];

export default function PortfolioPage() {
  const { visibleTokens, portfolio, settings, updateSettings, isLoadingPortfolio, mask } = usePortfolio();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | TokenCategory>('all');
  const [sortField, setSortField] = useState<SortField>('valueUsd');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedToken, setSelectedToken] = useState<TokenHolding | null>(null);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const ethPrice = useMemo(() => {
    const eth = portfolio.tokens.find((t) => t.symbol === 'ETH' && t.priceUsd > 0);
    return eth?.priceUsd ?? 3450;
  }, [portfolio.tokens]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleTokens
      .filter((t) => {
        if (category !== 'all' && t.category !== category) return false;
        if (!q) return true;
        return (
          t.name.toLowerCase().includes(q) ||
          t.symbol.toLowerCase().includes(q) ||
          t.contractAddress.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const diff = a[sortField] - b[sortField];
        return sortAsc ? diff : -diff;
      });
  }, [visibleTokens, category, search, sortField, sortAsc]);

  const totalFilteredUsd = useMemo(
    () => rows.reduce((sum, t) => sum + (SUPPORTED_CHAINS[t.chain].isTestnet ? 0 : t.valueUsd), 0),
    [rows]
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((v) => !v);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const exportCsv = () => {
    const headers = ['Chain', 'Name', 'Symbol', 'Contract', 'Balance', 'PriceUSD', 'Change24hPct', 'ValueUSD', 'WeightPct'];
    const lines = rows.map((t) => [
      t.chain,
      `"${t.name.replace(/"/g, '""')}"`,
      t.symbol,
      t.contractAddress,
      t.balance,
      t.priceUsd,
      t.change24h.toFixed(2),
      t.valueUsd.toFixed(2),
      t.weightPct.toFixed(2),
    ]);
    const csv = [headers.join(','), ...lines.map((l) => l.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dex-holdings-${shortenAddress(portfolio.address, 4)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyContract = (addr: string) => {
    navigator.clipboard?.writeText(addr);
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search token name, symbol, or 0x contract..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ hideDust: !settings.hideDust })}
              className={`h-9 px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                settings.hideDust
                  ? 'bg-blue-600/15 border-blue-500/30 text-blue-300'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              Hide Dust (&lt; ${settings.dustThresholdUsd})
            </button>

            <button
              type="button"
              onClick={exportCsv}
              disabled={rows.length === 0}
              className="h-9 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  category === cat.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-400 tabular-nums">
            Showing <span className="text-white font-semibold">{rows.length}</span> assets • Total{' '}
            <span className="text-white font-semibold">
              {mask(formatCurrency(totalFilteredUsd, settings.currency, ethPrice))}
            </span>
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-slate-400 bg-white/[0.02]">
                <th className="py-3.5 px-4 font-semibold">Asset</th>
                <th className="py-3.5 px-4 font-semibold">Network</th>
                <th className="py-3.5 px-4 font-semibold text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('priceUsd')}
                    className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    Price <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 font-semibold text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('change24h')}
                    className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    24h <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 font-semibold text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('balance')}
                    className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    Balance <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 font-semibold text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('valueUsd')}
                    className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    Value <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 font-semibold text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('weightPct')}
                    className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    Weight <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-sm">
              {isLoadingPortfolio ? (
                <TableSkeletonRows cols={7} />
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-slate-500">
                    No tokens match your current filters.
                  </td>
                </tr>
              ) : (
                rows.map((token) => (
                  <tr
                    key={token.id}
                    onClick={() => setSelectedToken(token)}
                    className="hover:bg-white/[0.03] transition cursor-pointer"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <TokenAvatar src={token.logo} symbol={token.symbol} size={32} />
                        <div>
                          <div className="font-semibold text-white">{token.symbol}</div>
                          <div className="text-xs text-slate-400 max-w-[160px] truncate">
                            {token.name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <ChainBadge chain={token.chain} />
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-slate-200">
                      {token.priceUsd > 0
                        ? formatCurrency(token.priceUsd, settings.currency, ethPrice)
                        : '—'}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right tabular-nums font-medium ${
                        token.change24h > 0
                          ? 'text-emerald-400'
                          : token.change24h < 0
                            ? 'text-red-400'
                            : 'text-slate-400'
                      }`}
                    >
                      {token.priceUsd > 0 ? formatPercent(token.change24h) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-slate-200">
                      {mask(formatTokenAmount(token.balance))}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-semibold text-white">
                      {SUPPORTED_CHAINS[token.chain].isTestnet
                        ? 'Testnet'
                        : mask(formatCurrency(token.valueUsd, settings.currency, ethPrice))}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-14 h-1.5 rounded-full bg-white/10 overflow-hidden hidden sm:block">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${Math.min(100, token.weightPct)}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-300 w-11 text-right">
                          {mask(`${token.weightPct.toFixed(1)}%`)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Token Detail Modal */}
      <Dialog open={!!selectedToken} onOpenChange={(o) => !o && setSelectedToken(null)}>
        <DialogContent className="bg-[#0d111a] border border-white/10 text-slate-100 max-w-md">
          {selectedToken && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <TokenAvatar src={selectedToken.logo} symbol={selectedToken.symbol} size={36} />
                  <div>
                    <div className="text-base font-bold">{selectedToken.name}</div>
                    <div className="text-xs text-slate-400 font-normal">
                      {selectedToken.symbol} • {SUPPORTED_CHAINS[selectedToken.chain].name}
                    </div>
                  </div>
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Token holding details
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
                    <div className="text-[11px] text-slate-400">Holdings Balance</div>
                    <div className="text-base font-bold tabular-nums text-white mt-0.5">
                      {mask(formatTokenAmount(selectedToken.balance))} {selectedToken.symbol}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
                    <div className="text-[11px] text-slate-400">Position Value</div>
                    <div className="text-base font-bold tabular-nums text-white mt-0.5">
                      {mask(formatCurrency(selectedToken.valueUsd, settings.currency, ethPrice))}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
                    <div className="text-[11px] text-slate-400">Unit Price</div>
                    <div className="text-sm font-semibold tabular-nums text-slate-200 mt-0.5">
                      {selectedToken.priceUsd > 0
                        ? formatCurrency(selectedToken.priceUsd, settings.currency, ethPrice)
                        : 'Unavailable'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
                    <div className="text-[11px] text-slate-400">Portfolio Weight</div>
                    <div className="text-sm font-semibold tabular-nums text-blue-300 mt-0.5">
                      {mask(`${selectedToken.weightPct.toFixed(2)}%`)}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-black/30 border border-white/10 p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Category</span>
                    <span className="capitalize text-slate-200 font-medium">
                      {selectedToken.category}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Contract</span>
                    {selectedToken.contractAddress === 'native' ? (
                      <span className="text-slate-200">Native Gas Token</span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-200">
                          {shortenAddress(selectedToken.contractAddress, 6)}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyContract(selectedToken.contractAddress)}
                          className="text-slate-400 hover:text-white cursor-pointer"
                        >
                          {copiedAddr ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {selectedToken.contractAddress !== 'native' && (
                  <a
                    href={`${SUPPORTED_CHAINS[selectedToken.chain].explorerUrl}/token/${selectedToken.contractAddress}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition"
                  >
                    View Token on Explorer <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
