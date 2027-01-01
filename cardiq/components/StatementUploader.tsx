"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  FileSpreadsheet,
  FileText,
  Loader2,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { SPEND_CATEGORIES, formatMoney } from "@/lib/cards/catalog";
import type {
  CreditCard,
  CurrencyCode,
  SpendCategory,
  StatementParseResult,
} from "@/lib/types";

interface StatementUploaderProps {
  cards: CreditCard[];
  currency: CurrencyCode;
  onApplyToPortfolio: (annualizedProfile: Record<SpendCategory, number>) => void;
}

export function StatementUploader({
  cards,
  currency,
  onApplyToPortfolio,
}: StatementUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<StatementParseResult | null>(null);
  const [assumedCardId, setAssumedCardId] = useState<string>(
    currency === "USD" ? "jp-morgan-reserve" : "sbi-cashback"
  );

  async function processFile(file: File) {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("currency", currency);
      formData.append("assumedActualCardId", assumedCardId);

      const response = await fetch("/api/statement/parse", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const err = (await response.json()) as { error?: string };
        throw new Error(err.error ?? "Failed to parse statement");
      }

      const data = (await response.json()) as StatementParseResult;
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not analyze statement."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadSampleStatement() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/statement/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "sample",
          currency,
          assumedActualCardId: assumedCardId,
        }),
      });
      if (!response.ok) throw new Error("Failed to load sample analysis");
      const data = (await response.json()) as StatementParseResult;
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load sample statement."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  }

  function applyAnnualizedSpend() {
    if (!result) return;
    const annualized: Record<SpendCategory, number> = {
      flights_hotels: Math.round(result.categoryTotals.flights_hotels * 12),
      dining: Math.round(result.categoryTotals.dining * 12),
      online_shopping: Math.round(result.categoryTotals.online_shopping * 12),
      fuel_utilities: Math.round(result.categoryTotals.fuel_utilities * 12),
      international_forex: Math.round(
        result.categoryTotals.international_forex * 12
      ),
      general_offline: Math.round(result.categoryTotals.general_offline * 12),
    };
    onApplyToPortfolio(annualized);
  }

  const categoryLabel = (id: SpendCategory) =>
    SPEND_CATEGORIES.find((c) => c.id === id)?.shortLabel ?? id;

  return (
    <div className="space-y-6">
      {/* Header + Baseline card picker */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-champagne">
            AI Statement OCR & Audit
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-zinc-100">
            Find rewards left on the table
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Drop a monthly PDF or CSV credit card statement to categorize spend,
            quantify missed rewards, and feed the Annual Portfolio Optimizer.
          </p>
        </div>

        <div className="shrink-0">
          <label className="block text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">
            Card Used on Statement
          </label>
          <select
            value={assumedCardId}
            onChange={(e) => setAssumedCardId(e.target.value)}
            className="mt-1 rounded-xl border border-white/10 bg-elevated px-3 py-2 text-xs text-zinc-200 focus:border-amber-200/40 focus:outline-none"
          >
            {cards.map((card) => (
              <option key={card.id} value={card.id}>
                {card.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-3xl border border-dashed p-8 text-center transition-colors sm:p-10 ${
          dragging
            ? "border-amber-200/60 bg-amber-200/[0.06]"
            : "border-white/15 bg-elevated/45 hover:border-white/25"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.csv,image/*,.txt"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void processFile(file);
          }}
        />

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-obsidian text-champagne">
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <UploadCloud className="h-5 w-5" />
          )}
        </div>

        <h3 className="mt-4 text-base font-medium text-zinc-100">
          {loading
            ? "Extracting & categorizing transactions…"
            : "Drag & drop your statement (PDF, CSV, or Image)"}
        </h3>
        <p className="mt-1 text-xs text-zinc-400">
          Supports CSV exports, PDF text streams, and Gemini Vision OCR when
          configured.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Choose File
          </button>
          <button
            id="load-sample-statement"
            type="button"
            disabled={loading}
            onClick={() => void loadSampleStatement()}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-200/40 hover:text-champagne disabled:opacity-50"
          >
            <FileText className="h-3.5 w-3.5" />
            Analyze Sample {currency} Statement
          </button>
        </div>

        {error && (
          <p className="mt-4 text-xs text-rose-300">{error}</p>
        )}
      </div>

      {/* Results View */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Missed Rewards Spotlight */}
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-3xl border border-amber-200/25 bg-gradient-to-br from-[#1C1A16] via-[#121215] to-[#0D0D10] p-6">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-champagne">
                <Sparkles className="h-3.5 w-3.5" />
                Optimization Opportunity • {result.filename}
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-zinc-100 sm:text-4xl">
                You left{" "}
                <span className="font-mono tabular-nums text-champagne">
                  {formatMoney(result.missedRewardsValue, result.currency)}
                </span>{" "}
                on the table
              </p>
              <p className="mt-2 text-xs text-zinc-400">
                Engine: <span className="font-mono text-zinc-300">{result.parserEngine}</span> •{" "}
                {result.transactions.length} transactions parsed across{" "}
                {formatMoney(result.totalSpend, result.currency)} spend.
              </p>

              <button
                id="apply-statement-to-portfolio"
                type="button"
                onClick={applyAnnualizedSpend}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-champagne px-4 py-2 text-xs font-semibold text-zinc-950 transition-transform hover:scale-[1.02]"
              >
                Auto-Fill Annual Portfolio Optimizer
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-elevated/60 p-4">
                <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Total Spend
                </p>
                <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-zinc-100">
                  {formatMoney(result.totalSpend, result.currency)}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-elevated/60 p-4">
                <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Actual Earned
                </p>
                <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-zinc-300">
                  {formatMoney(result.actualRewardsValue, result.currency)}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-elevated/60 p-4">
                <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Optimal Earn
                </p>
                <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-emerald-300">
                  {formatMoney(result.optimalRewardsValue, result.currency)}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-elevated/60 p-4">
                <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Annualized Gain
                </p>
                <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-champagne">
                  {formatMoney(result.missedRewardsValue * 12, result.currency)}
                </p>
              </div>
            </div>
          </div>

          {/* Transaction Breakdown Table */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-elevated/45">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Merchant</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 text-right font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Best Card</th>
                    <th className="px-4 py-3 text-right font-medium">Missed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {result.transactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-zinc-500">
                        {tx.date}
                      </td>
                      <td className="px-4 py-3 font-medium text-zinc-200">
                        {tx.merchant}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-zinc-300">
                          {categoryLabel(tx.category)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums text-zinc-200">
                        {formatMoney(tx.amount, result.currency)}
                      </td>
                      <td className="px-4 py-3 text-zinc-300">
                        {tx.recommendedCardName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums text-champagne">
                        {tx.missedValue > 1
                          ? `+${formatMoney(tx.missedValue, result.currency)}`
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
