"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Globe,
  Plane,
  ShoppingBag,
  Sparkles,
  Store,
  Utensils,
  Zap,
} from "lucide-react";
import {
  MERCHANT_QUICK_PICKS,
  SPEND_CATEGORIES,
  formatMoney,
} from "@/lib/cards/catalog";
import { SPRING_SNAPPY } from "@/lib/motion";
import type { CurrencyCode, MerchantId, SpendCategory } from "@/lib/types";

interface SpendSimulatorProps {
  spendAmount: number;
  onSpendAmountChange: (amount: number) => void;
  currency: CurrencyCode;
  category: SpendCategory;
  onCategoryChange: (category: SpendCategory) => void;
  merchant: MerchantId;
  onMerchantChange: (merchant: MerchantId) => void;
  usePartnerValue: boolean;
  onTogglePartnerValue: () => void;
}

const CATEGORY_ICONS: Record<SpendCategory, React.ReactNode> = {
  flights_hotels: <Plane className="h-3.5 w-3.5" />,
  dining: <Utensils className="h-3.5 w-3.5" />,
  online_shopping: <ShoppingBag className="h-3.5 w-3.5" />,
  fuel_utilities: <Zap className="h-3.5 w-3.5" />,
  international_forex: <Globe className="h-3.5 w-3.5" />,
  general_offline: <Store className="h-3.5 w-3.5" />,
};

export function SpendSimulator({
  spendAmount,
  onSpendAmountChange,
  currency,
  category,
  onCategoryChange,
  merchant,
  onMerchantChange,
  usePartnerValue,
  onTogglePartnerValue,
}: SpendSimulatorProps) {
  const sliderMax = currency === "INR" ? 300000 : 5000;
  const sliderStep = currency === "INR" ? 2500 : 50;
  const quickAmounts =
    currency === "INR"
      ? [10000, 45000, 120000, 220000]
      : [150, 750, 2000, 4500];

  return (
    <section className="rounded-3xl border border-white/10 bg-elevated/60 p-5 shadow-card backdrop-blur-xl sm:p-6">
      {/* Top Row: Amount input + valuation mode */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label
            htmlFor="spend-amount-input"
            className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400"
          >
            Simulate Spend Amount
          </label>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <div className="relative flex items-baseline">
              <span className="mr-1.5 font-mono text-2xl font-medium text-zinc-500 sm:text-3xl">
                {currency === "INR" ? "₹" : "$"}
              </span>
              <input
                id="spend-amount-input"
                type="number"
                min={0}
                step={sliderStep}
                value={spendAmount}
                onChange={(e) =>
                  onSpendAmountChange(Math.max(0, Number(e.target.value)))
                }
                className="w-48 bg-transparent font-mono text-3xl font-semibold tracking-[-0.03em] tabular-nums text-zinc-100 focus:outline-none sm:w-60 sm:text-4xl"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {quickAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onSpendAmountChange(preset)}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[11px] tabular-nums transition-colors ${
                    spendAmount === preset
                      ? "border-amber-200/40 bg-amber-200/10 text-champagne"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                  }`}
                >
                  {formatMoney(preset, currency)}
                </button>
              ))}
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={sliderMax}
            step={sliderStep}
            value={Math.min(spendAmount, sliderMax)}
            onChange={(e) => onSpendAmountChange(Number(e.target.value))}
            className="auric-slider mt-4 w-full max-w-2xl"
            aria-label="Spend amount slider"
          />
        </div>

        {/* Partner vs Cash baseline valuation toggle */}
        <button
          id="toggle-partner-value"
          type="button"
          onClick={onTogglePartnerValue}
          className={`inline-flex shrink-0 items-center gap-2 self-start rounded-full border px-3.5 py-2 text-xs font-medium transition-colors lg:self-end ${
            usePartnerValue
              ? "border-amber-200/40 bg-amber-200/10 text-champagne"
              : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/20"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {usePartnerValue
              ? "Max Partner Value (Accor / Hyatt)"
              : "Baseline Portal Cash Value"}
          </span>
        </button>
      </div>

      {/* Category Pill Tabs (shared layoutId) */}
      <div className="mt-6">
        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
          Spend Category
        </p>
        <div className="flex flex-wrap gap-2">
          {SPEND_CATEGORIES.map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                id={`category-pill-${item.id}`}
                type="button"
                onClick={() => {
                  onCategoryChange(item.id);
                  if (merchant !== "none") {
                    onMerchantChange("none");
                  }
                }}
                className={`relative inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "border-transparent text-zinc-950"
                    : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/20 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-category-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-zinc-100"
                  />
                )}
                <span className="relative z-10">{CATEGORY_ICONS[item.id]}</span>
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Merchant Quick-Picks */}
      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">
            Merchants
          </span>
          {MERCHANT_QUICK_PICKS.map((pick) => {
            const active = merchant === pick.id;
            return (
              <button
                key={pick.id}
                id={`merchant-pick-${pick.id}`}
                type="button"
                onClick={() => {
                  if (active) {
                    onMerchantChange("none");
                  } else {
                    onMerchantChange(pick.id);
                    onCategoryChange(pick.defaultCategory);
                  }
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-amber-200/45 bg-amber-200/10 text-champagne"
                    : "border-white/10 bg-obsidian/60 text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                }`}
                title={pick.hint}
              >
                {pick.label}
              </button>
            );
          })}
          {merchant !== "none" && (
            <button
              type="button"
              onClick={() => onMerchantChange("none")}
              className="ml-1 text-[11px] text-zinc-500 underline-offset-2 hover:text-zinc-300 hover:underline"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
