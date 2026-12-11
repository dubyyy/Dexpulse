'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Check,
  Copy,
  FlaskConical,
  Layers,
  LayoutDashboard,
  Menu,
  PieChart,
  RefreshCw,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import { CHAIN_LIST, shortenAddress } from '@/lib/chains';
import type { ChainFilter, CurrencyCode } from '@/lib/types';
import { usePortfolio } from '@/app/context/portfolio-context';
import { useAccount } from 'wagmi';
import { WalletModal } from './wallet-modal';
import { ConnectWalletPrompt } from './connect-wallet-prompt';

const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/portfolio', label: 'Holdings', icon: PieChart },
  { href: '/defi', label: 'DeFi & LP', icon: Layers },
  { href: '/activity', label: 'Activity', icon: Activity },
  { href: '/markets', label: 'Markets', icon: BarChart3 },
  { href: '/wallets', label: 'Wallets & Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    mode,
    activeAddress,
    selectedChain,
    setSelectedChain,
    isLoadingPortfolio,
    refreshPortfolio,
    settings,
    updateSettings,
    portfolioError,
    hydrated,
  } = usePortfolio();

  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const { status: accountStatus } = useAccount();
  // Wait for saved state and wagmi's auto-reconnect before prompting, so a
  // returning user with a connected wallet never sees the popup flash.
  // Once cancelled (or acted on), the prompt stays closed until the next page load.
  const [connectPromptDismissed, setConnectPromptDismissed] = useState(false);
  const showConnectPrompt =
    hydrated &&
    mode === 'demo' &&
    accountStatus === 'disconnected' &&
    !walletModalOpen &&
    !connectPromptDismissed;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!activeAddress) return;
    navigator.clipboard?.writeText(activeAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const currentNav = NAV_ITEMS.find((item) => item.href === pathname) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0b0f18] border-r border-white/[0.07] z-30">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-white/[0.07]">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-md shadow-blue-500/20">
            <Layers className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white">DexPulse</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest">
              Portfolio Terminal
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-blue-600/15 text-blue-300 border border-blue-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-blue-400' : 'text-slate-500'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Active Wallet Card in Sidebar */}
        <div className="p-3 border-t border-white/[0.07]">
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {mode === 'connected'
                  ? 'Connected Wallet'
                  : mode === 'watch'
                    ? 'Watching Address'
                    : 'Demo Mode'}
              </span>
              <span
                className={`w-2 h-2 rounded-full ${
                  mode === 'connected'
                    ? 'bg-emerald-400'
                    : mode === 'watch'
                      ? 'bg-cyan-400'
                      : 'bg-indigo-400'
                }`}
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-slate-200">
                {shortenAddress(activeAddress, 5)}
              </span>
              <button
                onClick={handleCopy}
                className="text-slate-400 hover:text-white transition cursor-pointer"
                title="Copy address"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <button
              onClick={() => setWalletModalOpen(true)}
              className="w-full py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition cursor-pointer"
            >
              Switch / Connect
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-64 bg-[#0b0f18] border-r border-white/10 h-full flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                  <Layers className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-sm text-white">DexPulse</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active
                        ? 'bg-blue-600/15 text-blue-300 border border-blue-500/25'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-[#07090e]/85 backdrop-blur-md border-b border-white/[0.07] px-4 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-white/5 text-slate-300 hover:text-white"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-base lg:text-lg font-semibold text-white truncate">
              {currentNav.label}
            </h1>
            {mode === 'demo' && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                <FlaskConical className="w-3 h-3" />
                Demo Data
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Chain Selector */}
            <select
              aria-label="Filter by chain"
              value={selectedChain}
              onChange={(e) => setSelectedChain(e.target.value as ChainFilter)}
              className="h-9 rounded-lg bg-[#0e1420] border border-white/10 px-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="all">All Chains</option>
              {CHAIN_LIST.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.shortName}
                </option>
              ))}
            </select>

            {/* Currency Selector */}
            <select
              aria-label="Display currency"
              value={settings.currency}
              onChange={(e) => updateSettings({ currency: e.target.value as CurrencyCode })}
              className="hidden sm:block h-9 rounded-lg bg-[#0e1420] border border-white/10 px-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="ETH">ETH (Ξ)</option>
            </select>

            {/* Refresh */}
            <button
              onClick={() => refreshPortfolio()}
              disabled={isLoadingPortfolio}
              className="h-9 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition flex items-center gap-1.5 text-xs cursor-pointer disabled:opacity-50"
              title="Refresh balances and prices"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoadingPortfolio ? 'animate-spin text-blue-400' : ''}`}
              />
              <span className="hidden md:inline">Sync</span>
            </button>

            {/* Connect / Switch Wallet */}
            <button
              onClick={() => setWalletModalOpen(true)}
              className="h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-sm shadow-blue-600/20"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-mono">
                {mode === 'demo' ? 'Connect Wallet' : shortenAddress(activeAddress, 4)}
              </span>
            </button>
          </div>
          {/* Sync progress bar */}
          {isLoadingPortfolio && (
            <div
              role="progressbar"
              aria-label="Syncing portfolio"
              className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-blue-500/10"
            >
              <div className="h-full w-1/4 bg-gradient-to-r from-blue-500 to-cyan-400 animate-sync-progress" />
            </div>
          )}
        </header>

        {/* Demo / Error Banner */}
        {mode === 'demo' && (
          <div className="bg-gradient-to-r from-indigo-950/60 via-blue-950/50 to-cyan-950/40 border-b border-indigo-500/20 px-4 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-indigo-200">
              Viewing sample multi-chain DEX portfolio. Connect your wallet or paste any{' '}
              <code className="font-mono text-cyan-300">0x</code> address for real-time on-chain tracking.
            </span>
            <button
              onClick={() => setWalletModalOpen(true)}
              className="text-cyan-300 hover:text-cyan-200 font-semibold underline underline-offset-2 cursor-pointer"
            >
              Connect or Watch Address →
            </button>
          </div>
        )}

        {portfolioError && (
          <div className="bg-red-950/50 border-b border-red-500/30 px-4 lg:px-8 py-2 text-xs text-red-300 flex items-center justify-between">
            <span>Live sync notice: {portfolioError}</span>
            <button
              onClick={() => refreshPortfolio()}
              className="underline hover:text-white cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 px-4 lg:px-8 py-6 pb-20 lg:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-[#0b0f18]/95 backdrop-blur-md border-t border-white/10 grid grid-cols-5 h-14">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] ${
                active ? 'text-blue-400 font-semibold' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>

      <WalletModal open={walletModalOpen} onOpenChange={setWalletModalOpen} />
      <ConnectWalletPrompt
        open={showConnectPrompt}
        onConnect={() => {
          setConnectPromptDismissed(true);
          setWalletModalOpen(true);
        }}
        onCancel={() => setConnectPromptDismissed(true)}
      />
    </div>
  );
}
