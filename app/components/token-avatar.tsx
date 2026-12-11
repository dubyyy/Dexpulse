'use client';

import React, { useState } from 'react';
import { SUPPORTED_CHAINS } from '@/lib/chains';
import type { ChainKey } from '@/lib/types';

export function TokenAvatar({
  src,
  symbol,
  size = 32,
}: {
  src?: string;
  symbol: string;
  size?: number;
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    const initials = symbol.slice(0, 3).toUpperCase();
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-full bg-gradient-to-br from-blue-500/25 to-cyan-500/20 border border-white/10 flex items-center justify-center text-[10px] font-bold text-blue-200 shrink-0"
      >
        {initials}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={symbol}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="rounded-full object-cover border border-white/10 shrink-0 bg-slate-900"
      onError={() => setErrored(true)}
    />
  );
}

export function ChainBadge({ chain }: { chain: ChainKey }) {
  const info = SUPPORTED_CHAINS[chain];
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/5 border border-white/10 text-slate-300">
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: info?.color ?? '#94a3b8' }}
      />
      {info?.shortName ?? chain}
    </span>
  );
}
