"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  X,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/cards/catalog";
import { DRAWER_BACKDROP_VARIANTS } from "@/lib/motion";
import type { CreditCard, RewardChangelogEntry, SyncRunSummary } from "@/lib/types";

interface SyncStatusModalProps {
  open: boolean;
  onClose: () => void;
  cards: CreditCard[];
  changelog: RewardChangelogEntry[];
  isSyncing: boolean;
  lastRun: SyncRunSummary | null;
  onTriggerSync: () => void;
}

export function SyncStatusModal({
  open,
  onClose,
  cards,
  changelog,
  isSyncing,
  lastRun,
  onTriggerSync,
}: SyncStatusModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Automated bank sync pipeline"
        >
          <motion.div
            variants={DRAWER_BACKDROP_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0E0E11] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-champagne">
                  Vercel Cron • Firecrawl + Zod Pipeline
                </p>
                <h2 className="mt-1 text-xl font-semibold text-zinc-100">
                  Automated Bank Reward Sync
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Endpoint:{" "}
                  <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">
                    /api/cron/sync-rewards
                  </code>{" "}
                  • Runs every 6 hours
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-full border border-white/10 bg-white/5 p-2 text-zinc-400 hover:text-white"
                aria-label="Close sync modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-elevated/60 p-4">
              <div className="text-xs text-zinc-300">
                {lastRun ? (
                  <>
                    Checked <strong>{lastRun.cardsChecked}</strong> official
                    pages via <span className="font-mono">{lastRun.providerUsed}</span>{" "}
                    • {lastRun.changesFound} diffs detected.
                  </>
                ) : (
                  <>
                    Monitoring {cards.length} flagship cards for base rate,
                    monthly cap, fee & partner transfer changes.
                  </>
                )}
              </div>
              <button
                id="trigger-sync-now"
                type="button"
                disabled={isSyncing}
                onClick={onTriggerSync}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
                />
                {isSyncing ? "Syncing…" : "Run Sync Now"}
              </button>
            </div>

            {/* Source URL status grid */}
            <h3 className="mt-6 text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
              Official Bank Sources ({cards.length})
            </h3>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {cards.map((card) => (
                <div
                  key={card.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-zinc-200">
                      {card.name}
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      Synced {formatRelativeTime(card.lastSyncedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {card.lastSyncStatus === "devalued" ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-300" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                    <a
                      href={card.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-zinc-400 hover:text-white"
                      aria-label={`Open ${card.name} official page`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Changelog */}
            <h3 className="mt-6 text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
              Recent Reward Changelog
            </h3>
            <div className="mt-2.5 space-y-2">
              {changelog.slice(0, 5).map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-200">
                      {entry.cardName} — {entry.title}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500">
                      {formatRelativeTime(entry.detectedAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-400">
                    {entry.summary}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
