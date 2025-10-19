"use client"

import { useEffect, useState } from "react"
import { useDynamicContext } from "@dynamic-labs/sdk-react-core"
import { PublicKey } from "@solana/web3.js"
import nacl from "tweetnacl"
import { verifyMessage } from "viem"

export default function SignMessage() {
  const { primaryWallet } = useDynamicContext()
  const [message, setMessage] = useState("Hello from Dynamic")
  const [signature, setSignature] = useState<string | null>(null)
  const [isSigning, setIsSigning] = useState(false)

  async function handleSignMessage() {
    if (!primaryWallet) return alert("Please connect a wallet first")

    try {
      setIsSigning(true)
      // 🔥 Dynamic automatically handles EVM / SVM
      const signedMessage = await primaryWallet.signMessage(message)

      console.log("Signature result:", signedMessage)
      if (signedMessage) {
        if (primaryWallet.chain === "SOL") {
          const msgUint8 = new TextEncoder().encode("Hello from Dynamic")

          // convert base64 signature -> Uint8Array
          const sigUint8 = Uint8Array.from(
            Buffer.from(
              "OfC4zWF+tQsgz3WmBvH0s7naC2IceTOFJCrMfjIb1ultArQpVocTh9T8RqYBpjvN+xoyTWkCbc3fBiLyf0/NAQ==",
              "base64"
            )
          )

          // public key -> Uint8Array
          const pubkey = new PublicKey(
            "Dk3fX8MAXctTSnrEf8z4GXS5bLwE4qnS5mdzNZRk7FGV"
          )
          const pubkeyBytes = pubkey.toBytes()

          const isValid = nacl.sign.detached.verify(
            msgUint8,
            sigUint8,
            pubkeyBytes
          )
          console.log("isValid SOL", isValid)
        }
        if (primaryWallet.chain === "EVM") {
          const isValid = await verifyMessage({
            address: "0xBC3A412A860Be7D6E59796D51Aa37320473bFe8b",
            message: "Hello from Dynamic",
            signature:
              "0xffb5ab80bb25184dff05d0894734469e9c60e00f6a1e4c4ff8073448788a41ae06d8639532c06bff66644f11a382767c7b739e54419ca4e4e4709544afdc3f601b",
          })
          console.log("isValid EVM", isValid)
        }
        setSignature(signedMessage)
      }
    } catch (err) {
      console.error("Sign message failed:", err)
      alert("Failed to sign message")
    } finally {
      setIsSigning(false)
    }
  }

  useEffect(() => {
    setSignature(null)
    setIsSigning(false)
  }, [primaryWallet])

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-xl border border-gray-700 p-6">
      <h2 className="mb-2 text-xl font-semibold text-white">
        Sign Message Demo
      </h2>

      <textarea
        className="w-full rounded-md border border-gray-600 bg-gray-900 p-2 text-white"
        rows={3}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <button
        disabled={isSigning}
        onClick={handleSignMessage}
        className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
      >
        {isSigning ? "Signing..." : "Sign Message"}
      </button>

      {signature && (
        <div className="mt-4 w-full break-all text-sm text-gray-300">
          <strong>Signature:</strong>
          <p className="text-green-400">{signature}</p>
        </div>
      )}
    </div>
  )
}
