"use client"

import * as React from "react"
import { X } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog"

export function WalletSelectorPopup({
  title,
  walletOptions,
  onSelect,
}: {
  title: string
  walletOptions: any[]
  onSelect: (key: string) => void
}) {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* Trigger button */}
      <DialogTrigger asChild>
        <button className="rounded-xl bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-500">
          {title}
        </button>
      </DialogTrigger>

      {/* Dialog content */}
      <DialogContent className="max-w-sm border-none bg-gray-900 p-0 text-white">
        <DialogHeader className="flex items-center justify-between p-4">
          <DialogTitle className="text-lg font-semibold">
            Select a Wallet
          </DialogTitle>
          <button
            onClick={() => setOpen(false)}
            className="rounded-md p-1 text-gray-400 hover:text-gray-200"
          >
            <X className="h-5 w-5" />
          </button>
        </DialogHeader>

        {/* Scrollable wallet list */}
        <div className="touch-scroll grid max-h-[60vh] grid-cols-2 gap-3 overflow-y-auto px-4 pb-4">
          {walletOptions.map((option) => (
            <button
              key={`${option.key}-${option.chain}`}
              onClick={() => {
                onSelect(option.key)
                setOpen(false)
              }}
              className="flex flex-col items-center justify-center gap-2 rounded-lg border border-gray-700 bg-gray-800 p-3 transition hover:bg-gray-700"
            >
              {option.metadata.icon ? (
                <img
                  src={option.metadata.icon}
                  alt={option.name}
                  className="h-8 w-8 rounded-md"
                />
              ) : (
                <div className="h-8 w-8 rounded-md bg-gray-700" />
              )}
              <span className="text-center text-sm text-gray-200">
                {option.name}
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
