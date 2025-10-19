"use client"

import { useState } from "react"
import {
  useDynamicContext,
  useSwitchWallet,
  useUserWallets,
  useWalletOptions,
} from "@dynamic-labs/sdk-react-core"
import { WalletIcon } from "@dynamic-labs/wallet-book"
import { CheckIcon, ChevronDownIcon, TrashIcon } from "lucide-react"

import { WalletSelectorPopup } from "@/components/popup/wallet-selector-popup"
import SignMessage from "@/components/sign-message"
import SwitchNetwork from "@/components/switch-network"

export default function HomePage() {
  const { primaryWallet, setShowAuthFlow, user, removeWallet, handleLogOut } =
    useDynamicContext()
  const switchWallet = useSwitchWallet()
  const userWallets = useUserWallets()
  const { selectWalletOption, walletOptions } = useWalletOptions()
  const [isDropdownOpen, setDropdownOpen] = useState(false)

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-950 text-white">
      <h1 className="mb-2 text-2xl font-bold">Dynamic + Wagmi POC</h1>

      {!primaryWallet ? (
        <div>
          <button onClick={() => setShowAuthFlow(true)}>Login</button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <div className="text-gray-400">
            Connected:&nbsp;
            <span className="font-mono text-white">
              {primaryWallet.address.slice(0, 6)}...
              {primaryWallet.address.slice(-4)}
            </span>
          </div>

          {/* ✅ Popup Modal for walletOptions */}
          {userWallets.length > 0 ? (
            <WalletSelectorPopup
              title={
                userWallets.length === 0 ? "Connect Wallet" : "Add New Wallet"
              }
              walletOptions={walletOptions}
              onSelect={(key) => selectWalletOption(key)}
            />
          ) : (
            <button onClick={() => setShowAuthFlow(true)}>Login</button>
          )}

          {/* ✅ Dropdown for userWallets */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen((p) => !p)}
              className="flex items-center gap-2 rounded-lg bg-gray-800 px-4 py-2 hover:bg-gray-700"
            >
              Manage Wallets <ChevronDownIcon className="h-4 w-4" />
            </button>

            {isDropdownOpen && (
              <div className="absolute mt-2 w-64 rounded-lg border border-gray-700 bg-gray-900 shadow-lg">
                {userWallets.length === 0 ? (
                  <div className="p-3 text-center text-gray-400">
                    No connected wallets
                  </div>
                ) : (
                  userWallets.map((wallet) => (
                    <div
                      key={wallet.id}
                      className="flex items-center justify-between px-3 py-2 transition hover:bg-gray-800"
                    >
                      <div className="flex items-center gap-2">
                        <WalletIcon
                          walletKey={wallet.connector.key}
                          icon={wallet.connector.metadata.icon}
                          className="h-5 w-5"
                        />
                        <span className="font-mono text-sm">
                          {wallet.address.slice(0, 6)}...
                          {wallet.address.slice(-4)}
                        </span>
                        {wallet.address === primaryWallet.address && (
                          <CheckIcon className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                      <div className="flex gap-2">
                        {wallet.address !== primaryWallet.address && (
                          <button
                            onClick={() => {
                              switchWallet(wallet.id)
                              setDropdownOpen(false)
                            }}
                            className="text-xs text-blue-400 hover:underline"
                          >
                            Switch
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (userWallets.length > 1) {
                              removeWallet(wallet.id)
                            } else {
                              handleLogOut()
                            }
                          }}
                          className="text-red-400 hover:text-red-500"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <SwitchNetwork />

          <SignMessage />
        </div>
      )}
    </main>
  )
}
