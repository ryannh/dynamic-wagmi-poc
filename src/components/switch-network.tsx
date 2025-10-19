"use client"

import { useEffect, useState } from "react"
import { useDynamicContext } from "@dynamic-labs/sdk-react-core"
import { Connection, PublicKey } from "@solana/web3.js"
import { useBalance, useChainId } from "wagmi"

const SOLANA_NETWORKS = [
  {
    name: "Solana Mainnet",
    id: "mainnet-beta",
    endpoint: "https://solana-mainnet.gateway.tatum.io",
  },
  {
    name: "Solana Devnet",
    id: "devnet",
    endpoint: "https://api.devnet.solana.com",
  },
]

export default function SwitchNetwork() {
  const { primaryWallet } = useDynamicContext()

  const chainId = useChainId()
  const enabledNetworks = primaryWallet?.connector.getEnabledNetworks()

  const [isSwitching, setIsSwitching] = useState(false)
  const [selectedSolanaNetwork, setSelectedSolanaNetwork] = useState(
    "https://solana-mainnet.gateway.tatum.io"
  )

  async function handleEvmSwitch(chainId: number) {
    try {
      setIsSwitching(true)
      primaryWallet?.switchNetwork(chainId)
    } catch (err) {
      console.error("EVM switch failed:", err)
    } finally {
      setIsSwitching(false)
    }
  }

  async function handleSolanaSwitch(endpoint: string) {
    try {
      setIsSwitching(true)
      if (window?.solana?.connect) {
        // manually reconnect to new endpoint (custom RPC)
        await window.solana.connect({ onlyIfTrusted: true })
        console.log("Switched Solana RPC →", endpoint)
      }
      setSelectedSolanaNetwork(endpoint)
    } catch (err) {
      console.error("Solana switch failed:", err)
    } finally {
      setIsSwitching(false)
    }
  }

  // detect active blockchain
  const activeChainType = primaryWallet?.chain // "EVM" | "SOL" | undefined

  const [solBalance, setSolBalance] = useState<number | null>(null)

  // === EVM BALANCE ===
  const evmBalance = useBalance({
    query: { enabled: primaryWallet?.chain === "EVM" },
    address:
      primaryWallet?.chain === "EVM"
        ? (primaryWallet?.address as `0x${string}`)
        : undefined,
  })

  const fetchSolBalance = async () => {
    if (primaryWallet?.chain !== "SOL") return
    const connection = new Connection(selectedSolanaNetwork)
    const balanceLamports = await connection.getBalance(
      new PublicKey(primaryWallet.address)
    )
    setSolBalance(balanceLamports / 1e9)
  }

  // === SOLANA BALANCE ===
  useEffect(() => {
    console.log("evmBalance", evmBalance)

    fetchSolBalance()
  }, [primaryWallet, selectedSolanaNetwork])

  return (
    <div className="flex flex-col items-center gap-6 py-10">
      <div className="text-sm text-gray-400">
        Chain type: <b>{activeChainType ?? "Unknown"}</b>
      </div>

      {/* === SWITCHER SECTION === */}
      {activeChainType === "EVM" && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">EVM Network:</span>
          <select
            value={chainId}
            disabled={isSwitching}
            onChange={(e) => handleEvmSwitch(Number(e.target.value))}
            className="rounded border border-gray-600 bg-transparent px-3 py-1 text-white"
          >
            {enabledNetworks?.map((chain) => (
              <option
                key={chain.chainId}
                value={chain.chainId}
                className="bg-gray-900 text-white"
              >
                {chain.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {activeChainType === "SOL" && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Solana Network:</span>
          <select
            value={selectedSolanaNetwork}
            disabled={isSwitching}
            onChange={(e) => handleSolanaSwitch(e.target.value)}
            className="rounded border border-gray-600 bg-transparent px-3 py-1 text-white"
          >
            {SOLANA_NETWORKS.map((n) => (
              <option
                key={n.id}
                value={n.endpoint}
                className="bg-gray-900 text-white"
              >
                {n.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div>Balances:</div>
      {primaryWallet?.chain === "EVM" && (
        <div>
          Balance: {evmBalance.data?.formatted} {evmBalance.data?.symbol}
        </div>
      )}
      {primaryWallet?.chain === "SOL" && (
        <div>Balance: {solBalance ?? "Loading..."} SOL</div>
      )}
    </div>
  )
}
