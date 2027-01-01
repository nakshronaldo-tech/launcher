"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Award, CheckCircle2, SlidersHorizontal } from "lucide-react";
import { SPEND_CATEGORIES, formatMoney } from "@/lib/cards/catalog";
import { SPRING_SNAPPY } from "@/lib/motion";
import {
  optimizePortfolio,
  type AnnualSpendProfile,
} from "@/lib/optimizer/portfolio";
import type {
  CreditCard,
  CurrencyCode,
  FxRatePayload,
  PortfolioRecommendation,
} from "@/lib/types";
import { CardVisual } from "./cards/CardVisual";

interface PortfolioOptimizerProps {
  cards: CreditCard[];
  currency: CurrencyCode;
  fx: FxRatePayload;
  annualProfile: AnnualSpendProfile;
  onUpdateProfile: (next: AnnualSpendProfile) => void;
}

export function PortfolioOptimizer({
  cards,
  currency,
  fx,
  annualProfile,
  onUpdateProfile,
}: PortfolioOptimizerProps) {
  const [comboMode, setComboMode] = useState<2 | 3>(2);

  const totalAnnualSpend = useMemo(
    () =>
      Object.values(annualProfile).reduce(
        (sum, v) => sum + Math.max(0, v),
        0
      ),
    [annualProfile]
  );

  const results = useMemo(
    () => optimizePortfolio(cards, annualProfile, currency, fx),
    [cards, annualProfile, currency, fx]
  );

  const activeCombo: PortfolioRecommendation | null =
    comboMode === 2 ? results.bestTwoCard : results.bestThreeCard;

  const sliderMax = currency === "INR" ? 1200000 : 25000;
  const sliderStep = currency === "INR" ? 25000 : 500;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-champagne">
            Annual Strategy Engine
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-zinc-100">
            Optimal 2-Card & 3-Card Combos
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Evaluates every card combination net of annual fees, fee waivers,
            credits, monthly caps, and milestone vouchers.
          </p>
        </div>

        {/* 2-Card / 3-Card switcher */}
        <div className="inline-flex rounded-full border border-white/10 bg-elevated p-1">
          {([2, 3] as const).map((size) => {
            const active = comboMode === size;
            return (
              <button
                key={size}
                id={`combo-mode-${size}`}
                type="button"
                onClick={() => setComboMode(size)}
                className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  active ? "text-zinc-950" : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-combo-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-zinc-100"
                  />
                )}
                <span className="relative z-10">Optimal {size}-Card</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Left: Annual Spend Sliders */}
        <div className="rounded-3xl border border-white/10 bg-elevated/55 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-zinc-300">
              <SlidersHorizontal className="h-3.5 w-3.5 text-champagne" />
              Annual Spend Profile
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-champagne">
              {formatMoney(totalAnnualSpend, currency)}/yr
            </span>
          </div>

          <div className="mt-5 space-y-5">
            {SPEND_CATEGORIES.map((cat) => {
              const value = annualProfile[cat.id];
              return (
                <div key={cat.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300">{cat.label}</span>
                    <span className="font-mono tabular-nums text-zinc-100">
                      {formatMoney(value, currency)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={sliderMax}
                    step={sliderStep}
                    value={Math.min(value, sliderMax)}
                    onChange={(e) =>
                      onUpdateProfile({
                        ...annualProfile,
                        [cat.id]: Number(e.target.value),
                      })
                    }
                    className="auric-slider mt-2 w-full"
                    aria-label={`${cat.label} annual spend`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Recommended Combo */}
        <div className="space-y-4">
          {activeCombo ? (
            <>
              <div className="rounded-3xl border border-amber-200/25 bg-gradient-to-br from-[#1C1A16] via-[#121215] to-[#0D0D10] p-6 shadow-spotlight">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-amber-200/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne">
                      <Award className="h-3 w-3" />
                      #1 {activeCombo.comboSize}-Card Strategy
                    </span>
                    <h3 className="mt-2 text-xl font-semibold text-zinc-100">
                      {activeCombo.cards.map((c) => c.name).join("  +  ")}
                    </h3>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                      Net Annual Value
                    </p>
                    <p className="font-mono text-3xl font-semibold tabular-nums text-champagne">
                      {formatMoney(activeCombo.netAnnualValue, currency)}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-emerald-300">
                      {activeCombo.blendedReturnPct.toFixed(2)}% blended net
                      return
                    </p>
                  </div>
                </div>

                {/* Mini 3D card combo showcase */}
                <div
                  className={`mt-6 grid gap-4 ${
                    activeCombo.comboSize === 2
                      ? "sm:grid-cols-2"
                      : "sm:grid-cols-3"
                  }`}
                >
                  {activeCombo.cards.map((card) => (
                    <div key={card.id}>
                      <CardVisual card={card} compact />
                      <p className="mt-2 text-center text-[11px] font-medium text-zinc-300">
                        {card.name}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Net Math Breakdown */}
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                      Base + Bonus Earn
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-zinc-100">
                      {formatMoney(activeCombo.grossAnnualRewards, currency)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                      Milestones
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-emerald-300">
                      +{formatMoney(activeCombo.milestoneBonusValue, currency)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                      Credits & Waivers
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-emerald-300">
                      +
                      {formatMoney(
                        activeCombo.annualCreditsAndWaivers,
                        currency
                      )}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                      Annual Fees
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-rose-300">
                      −{formatMoney(activeCombo.annualFeesTotal, currency)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Per-category card routing table */}
              <div className="rounded-2xl border border-white/10 bg-elevated/45 p-5">
                <h4 className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-400">
                  Category Routing Plan
                </h4>
                <div className="mt-3 space-y-2.5">
                  {activeCombo.assignments.map((assign) => {
                    const catLabel =
                      SPEND_CATEGORIES.find((c) => c.id === assign.category)
                        ?.label ?? assign.category;
                    return (
                      <div
                        key={assign.category}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-obsidian/50 px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-champagne" />
                          <span className="font-medium text-zinc-200">
                            {catLabel}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                            ({formatMoney(assign.annualSpend, currency)}/yr)
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-zinc-300">
                            {assign.cardName}
                          </span>
                          <span className="font-mono font-medium tabular-nums text-emerald-300">
                            +{formatMoney(assign.rewardValue, currency)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-elevated/40 p-10 text-center text-sm text-zinc-400">
              Select at least {comboMode} cards in your active region to compute
              combinations.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
