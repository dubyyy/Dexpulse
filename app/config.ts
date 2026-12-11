import { http, createConfig } from 'wagmi';
import { arbitrum, base, mainnet, optimism, polygon } from 'wagmi/chains';
import { injected, metaMask, safe, walletConnect } from 'wagmi/connectors';

const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

export const zkSyncSepolia = {
  id: 300,
  name: 'zkSync Sepolia',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://sepolia.era.zksync.dev'],
    },
  },
  blockExplorers: {
    default: { name: 'zkSync Explorer', url: 'https://sepolia.explorer.zksync.io/' },
  },
  testnet: true,
} as const;

const connectors = [
  injected(),
  metaMask(),
  safe(),
  ...(walletConnectProjectId
    ? [walletConnect({ projectId: walletConnectProjectId })]
    : []),
];

export const config = createConfig({
  chains: [mainnet, base, arbitrum, optimism, polygon, zkSyncSepolia],
  ssr: true,
  connectors,
  transports: {
    [mainnet.id]: http(),
    [base.id]: http(),
    [arbitrum.id]: http(),
    [optimism.id]: http(),
    [polygon.id]: http(),
    [zkSyncSepolia.id]: http('https://sepolia.era.zksync.dev'),
  },
});
