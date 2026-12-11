import { NextRequest, NextResponse } from 'next/server';
import { generatePortfolioChart } from '@/lib/demo-data';
import type { ChartPoint, Timeframe } from '@/lib/types';

const DAYS_MAP: Record<Timeframe, string> = {
  '1H': '1',
  '24H': '1',
  '7D': '7',
  '1M': '30',
  '1Y': '365',
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tfParam = (searchParams.get('timeframe') || '7D').toUpperCase() as Timeframe;
  const timeframe: Timeframe = DAYS_MAP[tfParam] ? tfParam : '7D';
  const baseValue = Number(searchParams.get('baseValue')) || 135722.18;

  try {
    const days = DAYS_MAP[timeframe];
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/ethereum/market_chart?vs_currency=usd&days=${days}`,
      { signal: AbortSignal.timeout(5000), next: { revalidate: 120 } }
    );

    if (!res.ok) {
      throw new Error('CoinGecko rate limited');
    }

    const data = (await res.json()) as { prices?: [number, number][] };
    let prices = data.prices ?? [];

    if (timeframe === '1H' && prices.length > 12) {
      prices = prices.slice(-12);
    } else if (prices.length > 36) {
      const step = Math.ceil(prices.length / 32);
      prices = prices.filter((_, idx) => idx % step === 0 || idx === prices.length - 1);
    }

    if (prices.length < 4) {
      throw new Error('Insufficient points');
    }

    const latestEth = prices[prices.length - 1][1] || 1;
    const points: ChartPoint[] = prices.map(([ts, ethPrice], i) => {
      const ethRatio = ethPrice / latestEth;
      // Blend portfolio smoothness (60% market correlation + 40% stable anchor)
      const portfolioFactor = 0.35 + 0.65 * ethRatio;
      const d = new Date(ts);
      const label =
        timeframe === '1H' || timeframe === '24H'
          ? d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
          : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      return {
        label,
        timestamp: ts,
        valueUsd: Number(
          (i === prices.length - 1 ? baseValue : baseValue * portfolioFactor).toFixed(2)
        ),
        ethBenchmarkUsd: Number((baseValue * ethRatio).toFixed(2)),
      };
    });

    return NextResponse.json({ points, source: 'coingecko' });
  } catch {
    const points = generatePortfolioChart(baseValue, timeframe);
    return NextResponse.json({ points, source: 'model' });
  }
}
