"use client"

import { EthereumWalletConnectors } from "@dynamic-labs/ethereum"
import { DynamicContextProvider } from "@dynamic-labs/sdk-react-core"
import { SolanaWalletConnectors } from "@dynamic-labs/solana"
import { DynamicWagmiConnector } from "@dynamic-labs/wagmi-connector"
import { QueryClientProvider } from "@tanstack/react-query"
import { WagmiProvider } from "wagmi"

import { queryClient, wagmiConfig } from "@/lib/wagmi-config"

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DynamicContextProvider
      settings={{
        environmentId: process.env.NEXT_PUBLIC_DYNAMIC_ENV_ID ?? "",
        walletConnectors: [EthereumWalletConnectors, SolanaWalletConnectors],
        initialAuthenticationMode: "connect-only",
      }}
    >
      <WagmiProvider config={wagmiConfig}>
        <QueryClientProvider client={queryClient}>
          <DynamicWagmiConnector>
            {/* <DynamicWidget /> */}
            {children}
          </DynamicWagmiConnector>
        </QueryClientProvider>
      </WagmiProvider>
    </DynamicContextProvider>
  )
}
