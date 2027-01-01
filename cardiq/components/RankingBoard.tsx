"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  Layers,
  Sparkles,
} from "lucide-react";
import { formatMoney, formatNumber } from "@/lib/cards/catalog";
import { RANK_ITEM_VARIANTS, SPRING_PRIMARY } from "@/lib/motion";
import type { CurrencyCode, RewardBreakdown } from "@/lib/types";
import { CardVisual } from "./cards/CardVisual";

interface RankingBoardProps {
  rankings: RewardBreakdown[];
  currency: CurrencyCode;
  usePartnerValue: boolean;
  onSelectCard: (breakdown: RewardBreakdown) => void;
}

export function RankingBoard({
  rankings,
  currency,
  usePartnerValue,
  onSelectCard,
}: RankingBoardProps) {
  if (!rankings.length) {
    return (
      <div className="rounded-2xl border border-white/10 bg-elevated/40 p-10 text-center text-sm text-zinc-400">
        No cards match the active region filter.
      </div>
    );
  }

  const winner = rankings[0];
  const contenders = rankings.slice(1);

  const winnerValue = usePartnerValue
    ? winner.bestPartnerValueDisplay
    : winner.netValueDisplay;
  const winnerPct = usePartnerValue
    ? winner.bestPartnerEffectivePct
    : winner.effectiveReturnPct;

  return (
    <div className="space-y-4">
      {/* #1 Winner Spotlight */}
      <motion.div
        layout
        layoutId={`rank-card-${winner.card.id}`}
        transition={SPRING_PRIMARY}
        onClick={() => onSelectCard(winner)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectCard(winner);
          }
        }}
        className="group relative cursor-pointer overflow-hidden rounded-3xl border border-amber-200/30 bg-gradient-to-br from-[#1C1A16] via-[#121215] to-[#0E0E11] p-5 shadow-spotlight transition-colors hover:border-amber-200/45 sm:p-6"
      >
        {/* Ambient metallic glow */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-3xl transition-opacity duration-500 group-hover:opacity-30"
          style={{ background: winner.card.aesthetic.accentHex }}
        />

        <div className="relative z-10 grid items-center gap-6 lg:grid-cols-[310px_1fr]">
          {/* Interactive 3D Tactile Card */}
          <div className="mx-auto w-full max-w-[310px]">
            <CardVisual
              card={winner.card}
              badgeText={winner.inWallet ? "Best Card" : "Top Match"}
            />
          </div>

          {/* Spotlight Metrics */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-amber-200/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-champagne">
                <Award className="h-3.5 w-3.5" />
                Best Card to Use
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-300">
                {winner.ruleLabel}
              </span>
              {!winner.inWallet && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-zinc-400">
                  Not in wallet
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-100 sm:text-3xl">
                  {winner.card.name}
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  {winner.card.issuer} •{" "}
                  {usePartnerValue && winner.bestPartner
                    ? `Optimal via ${winner.bestPartner.name} (${winner.bestPartner.ratio}:1)`
                    : `Baseline value (${winner.card.rewardUnit})`}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-mono text-3xl font-semibold tracking-[-0.03em] tabular-nums text-champagne sm:text-4xl">
                  {formatMoney(winnerValue, currency)}
                </p>
                <p className="font-mono text-xs tabular-nums text-emerald-300">
                  {winnerPct >= 0 ? "+" : ""}
                  {winnerPct.toFixed(2)}% effective return
                </p>
              </div>
            </div>

            {/* Detail Metric Strip */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                  Earned
                </p>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-zinc-100">
                  {formatNumber(winner.pointsEarned)}{" "}
                  <span className="text-[10px] font-normal text-zinc-400">
                    {winner.card.rewardUnit}
                  </span>
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                  Forex Impact
                </p>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-zinc-100">
                  {winner.forexFeeDisplay > 0 || winner.forexRebateDisplay > 0
                    ? formatMoney(
                        winner.forexRebateDisplay - winner.forexFeeDisplay,
                        currency
                      )
                    : "None"}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                  Cap Remaining
                </p>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-zinc-100">
                  {winner.capRemainingPoints !== null
                    ? `${formatNumber(winner.capRemainingPoints)} pts`
                    : winner.capRemainingSpendDisplay !== null
                    ? formatMoney(winner.capRemainingSpendDisplay, currency)
                    : "Uncapped"}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                  Inspection
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-champagne">
                  Flip & Calc
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </p>
              </div>
            </div>

            {(winner.capWarning || winner.tierHint) && (
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-3 py-2 text-xs text-amber-200">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{winner.capWarning ?? winner.tierHint}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Remaining Ranked Cards (live reorder with AnimatePresence popLayout) */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-zinc-400">
          <Layers className="h-3.5 w-3.5 text-zinc-500" />
          Live Comparison Ranking
        </div>
        <span className="text-[11px] text-zinc-500">
          Click any card to flip & inspect transfer partners
        </span>
      </div>

      <motion.div layout className="space-y-2.5">
        <AnimatePresence mode="popLayout">
          {contenders.map((item, idx) => {
            const rank = idx + 2;
            const displayVal = usePartnerValue
              ? item.bestPartnerValueDisplay
              : item.netValueDisplay;
            const displayPct = usePartnerValue
              ? item.bestPartnerEffectivePct
              : item.effectiveReturnPct;
            const deltaFromWinner = winnerValue - displayVal;

            return (
              <motion.div
                key={item.card.id}
                layout
                layoutId={`rank-card-${item.card.id}`}
                variants={RANK_ITEM_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={SPRING_PRIMARY}
                onClick={() => onSelectCard(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectCard(item);
                  }
                }}
                className={`group flex cursor-pointer flex-col gap-4 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                  item.inWallet
                    ? "border-white/10 bg-elevated/60 hover:border-white/25 hover:bg-elevated"
                    : "border-white/[0.06] bg-elevated/30 opacity-65 hover:opacity-100"
                }`}
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-obsidian font-mono text-xs tabular-nums text-zinc-400">
                    #{rank}
                  </span>

                  <div className="hidden w-24 shrink-0 sm:block">
                    <CardVisual card={item.card} compact interactive={false} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-zinc-100">
                        {item.card.name}
                      </h3>
                      {!item.inWallet && (
                        <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-zinc-400">
                          Unowned
                        </span>
                      )}
                      {item.capHit && (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-300/10 px-1.5 py-0.5 text-[10px] text-amber-200">
                          <AlertCircle className="h-2.5 w-2.5" />
                          Cap Hit
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-zinc-400">
                      {item.ruleLabel}
                      {item.tierHint ? ` • ${item.tierHint}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-xs tabular-nums text-zinc-400">
                      {formatNumber(item.pointsEarned)} {item.card.rewardUnit}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      −{formatMoney(Math.max(0, deltaFromWinner), currency)} vs #1
                    </p>
                  </div>

                  <div className="min-w-[100px] text-right">
                    <p className="font-mono text-lg font-semibold tabular-nums text-zinc-100">
                      {formatMoney(displayVal, currency)}
                    </p>
                    <p
                      className={`inline-flex items-center gap-1 font-mono text-xs tabular-nums ${
                        displayPct >= 3
                          ? "text-emerald-300"
                          : displayPct < 0
                          ? "text-rose-300"
                          : "text-zinc-400"
                      }`}
                    >
                      {usePartnerValue && <Sparkles className="h-2.5 w-2.5" />}
                      {displayPct >= 0 ? "+" : ""}
                      {displayPct.toFixed(2)}%
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
