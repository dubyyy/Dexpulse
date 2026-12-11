'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { config } from './config';
import { PortfolioProvider } from './context/portfolio-context';
import { AppShell } from './components/app-shell';
import './globals.css';

const queryClient = new QueryClient();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <title>DexPulse — Multi-Chain DEX Portfolio Tracker</title>
        <meta
          name="description"
          content="Real-time multi-chain DEX portfolio tracker, DeFi LP analytics, swap history, and live market screener."
        />
      </head>
      <body className="antialiased bg-[#07090e] text-slate-100 font-sans">
        <WagmiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <PortfolioProvider>
              <AppShell>{children}</AppShell>
            </PortfolioProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}
