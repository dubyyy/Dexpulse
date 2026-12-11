'use client';

import React from 'react';
import { Wallet } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

/**
 * Prompt shown while no wallet is connected or watched. The user can
 * connect, or cancel it with "Not now", the close button, Escape or a click outside.
 */
export function ConnectWalletPrompt({
  open,
  onConnect,
  onCancel,
}: {
  open: boolean;
  onConnect: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <DialogContent className="bg-[#0d111a] border border-white/10 text-slate-100 max-w-sm text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-blue-600/15 border border-blue-500/30 flex items-center justify-center">
          <Wallet className="w-6 h-6 text-blue-400" />
        </div>
        <DialogHeader className="items-center text-center sm:text-center">
          <DialogTitle className="text-lg">Connect your wallet</DialogTitle>
          <DialogDescription className="text-slate-400">
            You need to connect your wallet to use DexPulse. Once connected, your balances,
            DeFi positions and activity load automatically.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-2 flex flex-col gap-2">
          <button
            onClick={onConnect}
            className="h-10 w-full rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-blue-600/20"
          >
            <Wallet className="w-4 h-4" />
            Connect Wallet
          </button>
          <button
            onClick={onCancel}
            className="h-10 w-full rounded-lg border border-white/10 hover:bg-white/[0.04] text-slate-300 text-sm font-medium transition cursor-pointer"
          >
            Not now
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
