"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRightLeft,
  CheckCircle2,
  ExternalLink,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import {
  formatMoney,
  formatNumber,
  formatRelativeTime,
} from "@/lib/cards/catalog";
import { convertCurrency } from "@/lib/fx/rates";
import {
  DRAWER_BACKDROP_VARIANTS,
  DRAWER_PANEL_VARIANTS,
  SPRING_CARD_FLIP,
} from "@/lib/motion";
import { calculateAnnualMilestoneValue } from "@/lib/optimizer/calculator";
import type {
  CurrencyCode,
  FxRatePayload,
  RewardBreakdown,
  WalletUtilization,
} from "@/lib/types";
import { CardVisual } from "./CardVisual";

interface CardDrawerProps {
  breakdown: RewardBreakdown | null;
  currency: CurrencyCode;
  fx: FxRatePayload;
  usePartnerValue: boolean;
  utilization: WalletUtilization;
  onUpdateUtilization: (cardId: string, next: WalletUtilization) => void;
  onClose: () => void;
}

export function CardDrawer({
  breakdown,
  currency,
  fx,
  usePartnerValue,
  utilization,
  onUpdateUtilization,
  onClose,
}: CardDrawerProps) {
  const [flipped, setFlipped] = useState(false);
  const [transferPointsInput, setTransferPointsInput] = useState(25000);
  const [selectedPartnerIdx, setSelectedPartnerIdx] = useState(0);

  const card = breakdown?.card ?? null;

  const partnerCalc = useMemo(() => {
    if (!card || !card.transferPartners.length) return null;
    const partner =
      card.transferPartners[selectedPartnerIdx] ?? card.transferPartners[0];
    const partnerUnits = transferPointsInput * partner.ratio;
    const valueNative = partnerUnits * partner.valuePerPartnerUnit;
    const valueDisplay = convertCurrency(
      valueNative,
      card.currency,
      currency,
      fx
    );
    const valuePerPointDisplay =
      transferPointsInput > 0 ? valueDisplay / transferPointsInput : 0;

    return {
      partner,
      partnerUnits,
      valueDisplay,
      valuePerPointDisplay,
    };
  }, [card, selectedPartnerIdx, transferPointsInput, currency, fx]);

  const milestoneMax = useMemo(() => {
    if (!card) return 1000000;
    if (card.milestones.length) {
      const highest = Math.max(...card.milestones.map((m) => m.spendThreshold));
      return Math.round(highest * 1.2);
    }
    return card.currency === "USD" ? 100000 : 2000000;
  }, [card]);

  const milestoneState = useMemo(() => {
    if (!card) return null;
    return calculateAnnualMilestoneValue(card, utilization.annualSpendUsed);
  }, [card, utilization.annualSpendUsed]);

  const capRule = card?.monthlyCaps[0] ?? null;
  const capPct = useMemo(() => {
    if (!capRule) return 0;
    if (capRule.maxPointsPerMonth) {
      return Math.min(
        100,
        (utilization.monthlyPointsUsed / capRule.maxPointsPerMonth) * 100
      );
    }
    if (capRule.maxSpendPerMonth) {
      return Math.min(
        100,
        (utilization.monthlySpendUsed / capRule.maxSpendPerMonth) * 100
      );
    }
    return 0;
  }, [capRule, utilization]);

  return (
    <AnimatePresence>
      {card && breakdown && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`${card.name} details`}
        >
          <motion.div
            variants={DRAWER_BACKDROP_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            variants={DRAWER_PANEL_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-white/10 bg-[#0D0D10]/95 px-6 pb-10 pt-6 backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">
                  {card.issuer} • {card.tier}
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-[-0.02em] text-zinc-100">
                  {card.name}
                </h2>
              </div>
              <button
                id="close-card-drawer"
                onClick={onClose}
                className="rounded-full border border-white/10 bg-white/5 p-2 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close card inspector"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3D Flip Card Stage */}
            <div className="mt-6">
              <div
                className="perspective-1200 cursor-pointer"
                onClick={() => setFlipped((prev) => !prev)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setFlipped((prev) => !prev);
                  }
                }}
                aria-label="Click to flip credit card"
              >
                <motion.div
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={SPRING_CARD_FLIP}
                  className="preserve-3d relative mx-auto max-w-[360px]"
                >
                  <div className="backface-hidden">
                    <CardVisual card={card} interactive={!flipped} />
                  </div>
                  <div
                    className="backface-hidden absolute inset-0"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    <CardVisual card={card} interactive={false} showBack />
                  </div>
                </motion.div>
              </div>
              <div className="mt-3 flex items-center justify-center gap-2">
                <button
                  onClick={() => setFlipped((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
                >
                  <RotateCw className="h-3 w-3" />
                  {flipped ? "Show Front" : "Flip Card (180°)"}
                </button>
                <span className="text-[11px] text-zinc-500">
                  {card.aesthetic.finish}
                </span>
              </div>
            </div>

            {/* Current Transaction Snapshot */}
            <div className="mt-6 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  {usePartnerValue ? "Partner Return" : "Effective Return"}
                </p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-champagne">
                  {(usePartnerValue
                    ? breakdown.bestPartnerEffectivePct
                    : breakdown.effectiveReturnPct
                  ).toFixed(2)}
                  %
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  {usePartnerValue ? "Partner Value" : "Net Value"}
                </p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-zinc-100">
                  {formatMoney(
                    usePartnerValue
                      ? breakdown.bestPartnerValueDisplay
                      : breakdown.netValueDisplay,
                    currency
                  )}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Points Earned
                </p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-zinc-100">
                  {formatNumber(breakdown.pointsEarned)}
                </p>
              </div>
            </div>

            {/* Live Monthly Cap Utilization */}
            <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-300">
                  {capRule ? capRule.label : "Monthly Accelerated Capacity"}
                </h3>
                <span className="font-mono text-xs tabular-nums text-zinc-400">
                  {capRule ? `${capPct.toFixed(0)}% used` : "Uncapped"}
                </span>
              </div>

              {capRule ? (
                <>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${capPct}%` }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-full rounded-full ${
                        capPct >= 85
                          ? "bg-amber-400"
                          : "bg-gradient-to-r from-zinc-300 to-champagne"
                      }`}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="font-mono tabular-nums">
                      {capRule.maxPointsPerMonth
                        ? `${formatNumber(utilization.monthlyPointsUsed)} / ${formatNumber(capRule.maxPointsPerMonth)} ${card.rewardUnit}`
                        : `${formatMoney(utilization.monthlySpendUsed, card.currency)} / ${formatMoney(capRule.maxSpendPerMonth ?? 0, card.currency)}`}
                    </span>
                    <span className="text-zinc-500">Adjust usage below</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={
                      capRule.maxPointsPerMonth ??
                      capRule.maxSpendPerMonth ??
                      100000
                    }
                    step={capRule.maxPointsPerMonth ? 250 : 5000}
                    value={
                      capRule.maxPointsPerMonth
                        ? utilization.monthlyPointsUsed
                        : utilization.monthlySpendUsed
                    }
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      onUpdateUtilization(card.id, {
                        ...utilization,
                        ...(capRule.maxPointsPerMonth
                          ? { monthlyPointsUsed: val }
                          : { monthlySpendUsed: val }),
                      });
                    }}
                    className="auric-slider mt-3 w-full"
                    aria-label="Monthly cap utilization slider"
                  />
                </>
              ) : (
                <p className="mt-2 text-xs text-zinc-400">
                  No strict monthly earn cap on primary reward tiers. Update
                  monthly spend to model Axis/threshold tiers.
                </p>
              )}

              {card.tierThresholds.length > 0 && (
                <div className="mt-4 border-t border-white/10 pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300">
                      Monthly Spend Toward 35 ER/₹200
                    </span>
                    <span className="font-mono tabular-nums text-champagne">
                      {formatMoney(utilization.monthlySpendUsed, card.currency)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={300000}
                    step={5000}
                    value={utilization.monthlySpendUsed}
                    onChange={(e) =>
                      onUpdateUtilization(card.id, {
                        ...utilization,
                        monthlySpendUsed: Number(e.target.value),
                      })
                    }
                    className="auric-slider mt-2 w-full"
                  />
                </div>
              )}
            </section>

            {/* Interactive Annual Milestone Slider */}
            <section className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="h-3.5 w-3.5 text-champagne" />
                  <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-300">
                    Annual Milestone Tracker
                  </h3>
                </div>
                <span className="font-mono text-xs tabular-nums text-zinc-100">
                  {formatMoney(utilization.annualSpendUsed, card.currency)}
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={milestoneMax}
                step={card.currency === "USD" ? 1000 : 25000}
                value={Math.min(utilization.annualSpendUsed, milestoneMax)}
                onChange={(e) =>
                  onUpdateUtilization(card.id, {
                    ...utilization,
                    annualSpendUsed: Number(e.target.value),
                  })
                }
                className="auric-slider mt-4 w-full"
                aria-label="Annual spend milestone slider"
              />

              {card.milestones.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {card.milestones.map((ms) => {
                    const hit = utilization.annualSpendUsed >= ms.spendThreshold;
                    return (
                      <div
                        key={ms.label}
                        className="flex items-center justify-between text-xs"
                      >
                        <span
                          className={`flex items-center gap-2 ${
                            hit ? "text-emerald-300" : "text-zinc-400"
                          }`}
                        >
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${
                              hit ? "opacity-100" : "opacity-30"
                            }`}
                          />
                          {ms.label}
                        </span>
                        <span className="font-mono tabular-nums text-zinc-500">
                          {formatMoney(ms.spendThreshold, card.currency)}
                        </span>
                      </div>
                    );
                  })}
                  {milestoneState && milestoneState.unlockedValue > 0 && (
                    <p className="pt-1 text-[11px] text-champagne">
                      Unlocked milestone value:{" "}
                      {formatMoney(
                        convertCurrency(
                          milestoneState.unlockedValue,
                          card.currency,
                          currency,
                          fx
                        ),
                        currency
                      )}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs text-zinc-500">
                  No spend-threshold milestones; value comes from ongoing 3X–10X
                  earn & annual {formatMoney(card.annualCredits, card.currency)}{" "}
                  travel credit.
                </p>
              )}
            </section>

            {/* Optimal Transfer Partner Calculator */}
            {partnerCalc && (
              <section className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ArrowRightLeft className="h-3.5 w-3.5 text-champagne" />
                    <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-300">
                      Transfer Partner Calculator
                    </h3>
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    Ratio {partnerCalc.partner.ratio}:1
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {card.transferPartners.map((partner, idx) => (
                    <button
                      key={partner.name}
                      onClick={() => setSelectedPartnerIdx(idx)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                        idx === selectedPartnerIdx
                          ? "border-amber-200/40 bg-amber-200/10 text-champagne"
                          : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {partner.name}
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <label className="text-xs text-zinc-400">
                    Convert {card.rewardUnit}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={transferPointsInput}
                    onChange={(e) =>
                      setTransferPointsInput(Math.max(0, Number(e.target.value)))
                    }
                    className="w-32 rounded-lg border border-white/10 bg-obsidian px-3 py-1.5 text-right font-mono text-sm tabular-nums text-zinc-100 focus:border-amber-200/40 focus:outline-none"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-obsidian/70 px-3.5 py-2.5">
                  <div>
                    <p className="text-[11px] text-zinc-400">
                      {formatNumber(partnerCalc.partnerUnits)} partner miles/pts
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      {partnerCalc.partner.bestFor}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-base font-semibold tabular-nums text-champagne">
                      {formatMoney(partnerCalc.valueDisplay, currency)}
                    </p>
                    <p className="font-mono text-[10px] tabular-nums text-zinc-500">
                      {formatMoney(partnerCalc.valuePerPointDisplay, currency, 2)}
                      /pt
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Key Perks */}
            <section className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-champagne" />
                <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-300">
                  Flagship Benefits
                </h3>
              </div>
              <ul className="mt-3 space-y-2 text-xs text-zinc-300">
                {card.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-champagne" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Official Source Verification */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-[11px]">
              <div className="flex items-center gap-2 text-zinc-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>
                  Last synced{" "}
                  <strong className="font-medium text-zinc-200">
                    {formatRelativeTime(card.lastSyncedAt)}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={card.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-zinc-300 underline-offset-4 hover:text-white hover:underline"
                >
                  Product Page <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={card.mitcUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-champagne underline-offset-4 hover:underline"
                >
                  MITC <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
