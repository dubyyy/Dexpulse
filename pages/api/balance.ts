import type { NextApiRequest, NextApiResponse } from 'next';
import { createPublicClient, formatEther, formatUnits, http, parseAbi } from 'viem';
import { mainnet } from 'viem/chains';

const client = createPublicClient({
  chain: mainnet,
  transport: http(),
});

const ERC20_ABI = parseAbi([
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
]);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { address, token } = req.query;

  if (!address || typeof address !== 'string' || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return res.status(400).json({ error: 'Missing or invalid address' });
  }

  const walletAddress = address as `0x${string}`;

  try {
    if (!token) {
      const balance = await client.getBalance({ address: walletAddress });
      return res.status(200).json({
        address,
        token: 'ETH',
        balance: formatEther(balance),
      });
    }

    if (typeof token === 'string' && /^0x[a-fA-F0-9]{40}$/.test(token)) {
      const tokenAddress = token as `0x${string}`;
      const [rawBalance, decimals, symbol] = await Promise.all([
        client.readContract({
          address: tokenAddress,
          abi: ERC20_ABI,
          functionName: 'balanceOf',
          args: [walletAddress],
        }),
        client.readContract({
          address: tokenAddress,
          abi: ERC20_ABI,
          functionName: 'decimals',
        }),
        client.readContract({
          address: tokenAddress,
          abi: ERC20_ABI,
          functionName: 'symbol',
        }),
      ]);

      return res.status(200).json({
        address,
        token: symbol,
        balance: formatUnits(rawBalance, decimals),
      });
    }

    return res.status(400).json({ error: 'Invalid token address' });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Internal error';
    return res.status(500).json({ error: errorMessage });
  }
}
