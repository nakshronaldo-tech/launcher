"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, Plus, Wallet } from "lucide-react";
import { SPRING_SNAPPY } from "@/lib/motion";
import type { CreditCard } from "@/lib/types";

interface CardWalletBarProps {
  cards: CreditCard[];
  walletIds: string[];
  onToggleCard: (cardId: string) => void;
}

export function CardWalletBar({
  cards,
  walletIds,
  onToggleCard,
}: CardWalletBarProps) {
  const walletSet = new Set(walletIds);

  return (
    <div className="rounded-2xl border border-white/10 bg-elevated/55 p-4 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-zinc-300">
          <Wallet className="h-3.5 w-3.5 text-champagne" />
          My Wallet ({walletIds.length}/{cards.length})
        </div>
        <p className="text-[11px] text-zinc-500">
          Toggle cards you hold to reorder rankings live
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {cards.map((card) => {
          const owned = walletSet.has(card.id);
          return (
            <motion.button
              key={card.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={() => onToggleCard(card.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                owned
                  ? "border-white/25 bg-white/10 text-zinc-100"
                  : "border-white/10 bg-transparent text-zinc-500 hover:border-white/20 hover:text-zinc-300"
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-white/20"
                style={{ backgroundColor: card.aesthetic.accentHex }}
              />
              <span>{card.name.replace("Card", "").trim()}</span>
              {owned ? (
                <Check className="h-3 w-3 text-emerald-400" />
              ) : (
                <Plus className="h-3 w-3 opacity-60" />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
