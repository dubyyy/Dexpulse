'use client';

import React, { useState } from 'react';
import { useConnect, useDisconnect, type Connector } from 'wagmi';
import { Check, Eye, FlaskConical, Plus, Trash2, Wallet } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { isValidEvmAddress, shortenAddress } from '@/lib/chains';
import { usePortfolio } from '@/app/context/portfolio-context';

export function WalletModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { connectors, connect, isPending, error: connectError } = useConnect();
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
  } = usePortfolio();

  const [inputAddress, setInputAddress] = useState('');
  const [inputLabel, setInputLabel] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleWatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEvmAddress(inputAddress)) {
      setFormError('Please enter a valid 42-character EVM address starting with 0x.');
      return;
    }
    setFormError(null);
    addWatchedWallet(inputAddress, inputLabel);
    setInputAddress('');
    setInputLabel('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0d111a] border border-white/10 text-slate-100 max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Wallet className="w-5 h-5 text-blue-400" />
            Wallet & Address Manager
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-xs">
            Connect a Web3 wallet, track any public EVM address in watch-only mode, or explore with the demo portfolio.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* Connected Wallet Section */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Web3 Wallet Connection
              </span>
              {isConnected && connectedAddress && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                  Connected
                </span>
              )}
            </div>

            {isConnected && connectedAddress ? (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-black/30 rounded-lg p-3 border border-white/5">
                <div>
                  <div className="text-sm font-mono font-medium text-white">
                    {shortenAddress(connectedAddress, 6)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {mode === 'connected' ? 'Currently active' : 'Connected in background'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {mode !== 'connected' && (
                    <button
                      onClick={() => {
                        activateConnectedWallet();
                        onOpenChange(false);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition cursor-pointer"
                    >
                      Use Wallet
                    </button>
                  )}
                  <button
                    onClick={() => disconnect()}
                    className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-xs font-medium text-red-300 border border-red-500/20 transition cursor-pointer"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {connectors.map((connector: Connector) => (
                  <button
                    key={connector.uid}
                    disabled={isPending}
                    onClick={() => {
                      connect(
                        { connector },
                        {
                          onSuccess: () => onOpenChange(false),
                        }
                      );
                    }}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium text-slate-100 transition cursor-pointer disabled:opacity-50"
                  >
                    <span>{connector.name}</span>
                    <span className="text-[10px] text-slate-400">Connect</span>
                  </button>
                ))}
              </div>
            )}

            {connectError && (
              <p className="text-xs text-red-400">{connectError.message}</p>
            )}
          </div>

          {/* Watch Any Address */}
          <form
            onSubmit={handleWatchSubmit}
            className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              Track Any Address (Watch-Only)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="0x... wallet address"
                value={inputAddress}
                onChange={(e) => setInputAddress(e.target.value)}
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Label (optional)"
                value={inputLabel}
                onChange={(e) => setInputLabel(e.target.value)}
                className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            {formError && <p className="text-xs text-red-400">{formError}</p>}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Track Address
            </button>

            {watchedWallets.length > 0 && (
              <div className="pt-2 space-y-1.5">
                <div className="text-[11px] text-slate-400">Saved Watchlist Wallets</div>
                {watchedWallets.map((w) => {
                  const isActive =
                    mode === 'watch' && activeAddress.toLowerCase() === w.address.toLowerCase();
                  return (
                    <div
                      key={w.address}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition ${
                        isActive
                          ? 'bg-blue-500/10 border-blue-500/40 text-white'
                          : 'bg-black/25 border-white/5 text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          selectWatchAddress(w.address);
                          onOpenChange(false);
                        }}
                        className="flex items-center gap-2 text-left flex-1 cursor-pointer"
                      >
                        {isActive ? (
                          <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        )}
                        <span className="font-medium">{w.label}</span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {shortenAddress(w.address, 5)}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeWatchedWallet(w.address)}
                        className="p-1 text-slate-500 hover:text-red-400 transition cursor-pointer"
                        title="Remove wallet"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </form>

          {/* Demo Mode */}
          <div className="flex items-center justify-between rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3.5">
            <div className="flex items-center gap-2.5">
              <FlaskConical className="w-4 h-4 text-indigo-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-white">Demo Portfolio Mode</div>
                <div className="text-[11px] text-slate-400">
                  Explore multi-chain DEX holdings, swaps, and LP positions
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                enableDemoMode();
                onOpenChange(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                mode === 'demo'
                  ? 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/30'
                  : 'bg-white/10 hover:bg-white/15 text-white'
              }`}
            >
              {mode === 'demo' ? 'Active' : 'Use Demo'}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
