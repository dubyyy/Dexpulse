'use client';

import React, { useState } from 'react';
import { useConnect, useDisconnect, type Connector } from 'wagmi';
import {
  Check,
  Eye,
  FlaskConical,
  Plus,
  RotateCcw,
  Settings,
  Trash2,
  Wallet,
} from 'lucide-react';
import { CHAIN_LIST, isValidEvmAddress, shortenAddress } from '@/lib/chains';
import type { ChainFilter, CurrencyCode } from '@/lib/types';
import { usePortfolio } from '@/app/context/portfolio-context';

export default function WalletsAndSettingsPage() {
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  const {
    mode,
    activeAddress,
    connectedAddress,
    isConnected,
    watchedWallets,
    addWatchedWallet,
    removeWatchedWallet,
    selectWatchAddress,
    activateConnectedWallet,
    enableDemoMode,
    settings,
    updateSettings,
    resetLocalData,
  } = usePortfolio();

  const [newAddress, setNewAddress] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [addrError, setAddrError] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEvmAddress(newAddress)) {
      setAddrError('Enter a valid 0x EVM address.');
      return;
    }
    setAddrError(null);
    addWatchedWallet(newAddress, newLabel);
    setNewAddress('');
    setNewLabel('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: Wallets & Watchlist */}
      <div className="space-y-6">
        {/* Connected Web3 Wallet */}
        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">Connected Web3 Wallet</h2>
            </div>
            {mode === 'demo' ? (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300">
                Demo Active
              </span>
            ) : (
              <button
                type="button"
                onClick={enableDemoMode}
                className="inline-flex items-center gap-1 text-xs text-indigo-300 hover:text-indigo-200 cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Switch to Demo
              </button>
            )}
          </div>

          {isConnected && connectedAddress ? (
            <div className="rounded-xl bg-black/30 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-slate-400">Browser Wallet</div>
                <div className="text-sm font-mono font-semibold text-white mt-0.5">
                  {connectedAddress}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {mode !== 'connected' && (
                  <button
                    type="button"
                    onClick={activateConnectedWallet}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    Activate
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => disconnect()}
                  className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-xs font-semibold text-red-300 border border-red-500/20 cursor-pointer"
                >
                  Disconnect
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {connectors.map((c: Connector) => (
                <button
                  key={c.uid}
                  disabled={isPending}
                  onClick={() => connect({ connector: c })}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-50"
                >
                  <span>{c.name}</span>
                  <span className="text-[11px] text-blue-400">Connect</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Watched Addresses */}
        <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">Watched Addresses (Read-Only)</h2>
          </div>

          <form onSubmit={handleAdd} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="0x... EVM address"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                className="sm:col-span-2 h-9 px-3 rounded-lg bg-black/40 border border-white/10 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Wallet label"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="h-9 px-3 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            {addrError && <p className="text-xs text-red-400">{addrError}</p>}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add & Track Wallet
            </button>
          </form>

          <div className="space-y-2 pt-2">
            {watchedWallets.map((w) => {
              const isActive =
                mode === 'watch' && activeAddress.toLowerCase() === w.address.toLowerCase();
              return (
                <div
                  key={w.address}
                  className={`flex items-center justify-between p-3 rounded-xl border text-xs ${
                    isActive
                      ? 'bg-blue-500/10 border-blue-500/35 text-white'
                      : 'bg-black/25 border-white/5 text-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectWatchAddress(w.address)}
                    className="flex items-center gap-2.5 text-left flex-1 cursor-pointer"
                  >
                    {isActive ? (
                      <Check className="w-4 h-4 text-blue-400 shrink-0" />
                    ) : (
                      <Eye className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <div>
                      <div className="font-semibold text-white">{w.label}</div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {shortenAddress(w.address, 8)}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeWatchedWallet(w.address)}
                    className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: App Preferences */}
      <div className="rounded-2xl bg-[#0d111a] border border-white/[0.07] p-5 space-y-5 h-fit">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-slate-300" />
          <h2 className="text-sm font-semibold text-white">Terminal Preferences</h2>
        </div>

        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium text-white">Display Currency</div>
              <div className="text-slate-400">Convert all portfolio values and prices</div>
            </div>
            <select
              value={settings.currency}
              onChange={(e) => updateSettings({ currency: e.target.value as CurrencyCode })}
              className="h-9 rounded-lg bg-black/40 border border-white/10 px-3 text-white"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="ETH">ETH (Ξ)</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium text-white">Default Network Filter</div>
              <div className="text-slate-400">Applied when launching the dashboard</div>
            </div>
            <select
              value={settings.defaultChain}
              onChange={(e) => updateSettings({ defaultChain: e.target.value as ChainFilter })}
              className="h-9 rounded-lg bg-black/40 border border-white/10 px-3 text-white"
            >
              <option value="all">All Chains</option>
              {CHAIN_LIST.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.shortName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium text-white">Auto-Refresh Interval</div>
              <div className="text-slate-400">Automatic sync cadence for live wallets</div>
            </div>
            <select
              value={settings.autoRefreshSec}
              onChange={(e) => updateSettings({ autoRefreshSec: Number(e.target.value) })}
              className="h-9 rounded-lg bg-black/40 border border-white/10 px-3 text-white"
            >
              <option value={0}>Manual only</option>
              <option value={30}>Every 30s</option>
              <option value={60}>Every 60s</option>
              <option value={300}>Every 5 min</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div>
              <div className="font-medium text-white">Hide Dust Balances</div>
              <div className="text-slate-400">
                Hide spam or balances below ${settings.dustThresholdUsd}
              </div>
            </div>
            <button
              type="button"
              onClick={() => updateSettings({ hideDust: !settings.hideDust })}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                settings.hideDust
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {settings.hideDust ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div className="border-t border-white/[0.07] pt-4 flex items-center justify-between">
            <div>
              <div className="font-medium text-white">Reset Local Preferences</div>
              <div className="text-slate-400">Clear saved watchlists, LP entries, and settings</div>
            </div>
            <button
              type="button"
              onClick={resetLocalData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/20 font-semibold transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
