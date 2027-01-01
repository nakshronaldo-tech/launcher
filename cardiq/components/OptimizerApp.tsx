"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Plus, ShieldCheck } from "lucide-react";
import {
  DEFAULT_UTILIZATION,
  DEFAULT_WALLET_IDS,
  formatMoney,
  formatRelativeTime,
} from "@/lib/cards/catalog";
import { convertCurrency } from "@/lib/fx/rates";
import { SPRING_PRIMARY } from "@/lib/motion";
import { rankCardsForSpend } from "@/lib/optimizer/calculator";
import type { AnnualSpendProfile } from "@/lib/optimizer/portfolio";
import type {
  CreditCard,
  CurrencyCode,
  FxRatePayload,
  MerchantId,
  RegionFilter,
  RewardBreakdown,
  RewardChangelogEntry,
  SpendCategory,
  SyncRunSummary,
  WalletUtilization,
} from "@/lib/types";
import { AppHeader, type ActiveTab } from "./AppHeader";
import { DevaluationBanner } from "./DevaluationBanner";
import { PortfolioOptimizer } from "./PortfolioOptimizer";
import { RankingBoard } from "./RankingBoard";
import { SpendSimulator } from "./SpendSimulator";
import { StatementUploader } from "./StatementUploader";
import { SyncStatusModal } from "./SyncStatusModal";
import { CardDrawer } from "./cards/CardDrawer";
import { CardVisual } from "./cards/CardVisual";
import { CardWalletBar } from "./cards/CardWalletBar";

interface OptimizerAppProps {
  initialCards: CreditCard[];
  initialChangelog: RewardChangelogEntry[];
  initialFx: FxRatePayload;
  initialLatestSync: string;
}

const DEFAULT_ANNUAL_PROFILE_INR: AnnualSpendProfile = {
  flights_hotels: 320000,
  dining: 180000,
  online_shopping: 360000,
  fuel_utilities: 110000,
  international_forex: 190000,
  general_offline: 240000,
};

const STORAGE_WALLET_KEY = "auric-wallet-ids-v1";
const STORAGE_UTIL_KEY = "auric-util-map-v1";

export function OptimizerApp({
  initialCards,
  initialChangelog,
  initialFx,
  initialLatestSync,
}: OptimizerAppProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("optimizer");
  const [cards, setCards] = useState<CreditCard[]>(initialCards);
  const [changelog, setChangelog] =
    useState<RewardChangelogEntry[]>(initialChangelog);
  const [fx, setFx] = useState<FxRatePayload>(initialFx);
  const [latestSync, setLatestSync] = useState<string>(initialLatestSync);

  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [region, setRegion] = useState<RegionFilter>("ALL");
  const [spendAmount, setSpendAmount] = useState<number>(45000);
  const [category, setCategory] = useState<SpendCategory>("flights_hotels");
  const [merchant, setMerchant] = useState<MerchantId>("none");
  const [usePartnerValue, setUsePartnerValue] = useState<boolean>(true);

  const [walletIds, setWalletIds] = useState<string[]>(DEFAULT_WALLET_IDS);
  const [utilizationMap, setUtilizationMap] =
    useState<Record<string, WalletUtilization>>(DEFAULT_UTILIZATION);
  const [annualProfile, setAnnualProfile] = useState<AnnualSpendProfile>(
    DEFAULT_ANNUAL_PROFILE_INR
  );

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncRun, setLastSyncRun] = useState<SyncRunSummary | null>(null);

  // Hydrate persisted wallet preferences safely on client
  useEffect(() => {
    try {
      const savedWallet = localStorage.getItem(STORAGE_WALLET_KEY);
      if (savedWallet) {
        const parsed = JSON.parse(savedWallet) as unknown;
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWalletIds(parsed.filter((v): v is string => typeof v === "string"));
        }
      }
      const savedUtil = localStorage.getItem(STORAGE_UTIL_KEY);
      if (savedUtil) {
        const parsed = JSON.parse(savedUtil) as Record<string, WalletUtilization>;
        if (parsed && typeof parsed === "object") {
          setUtilizationMap((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  // Fetch freshest FX rate in background on mount
  useEffect(() => {
    fetch("/api/fx")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: FxRatePayload | null) => {
        if (data?.usdToInr) setFx(data);
      })
      .catch(() => undefined);
  }, []);

  function handleCurrencyChange(next: CurrencyCode) {
    if (next === currency) return;
    const convertedSpend = Math.round(
      convertCurrency(spendAmount, currency, next, fx)
    );
    setSpendAmount(convertedSpend);
    setAnnualProfile({
      flights_hotels: Math.round(
        convertCurrency(annualProfile.flights_hotels, currency, next, fx)
      ),
      dining: Math.round(
        convertCurrency(annualProfile.dining, currency, next, fx)
      ),
      online_shopping: Math.round(
        convertCurrency(annualProfile.online_shopping, currency, next, fx)
      ),
      fuel_utilities: Math.round(
        convertCurrency(annualProfile.fuel_utilities, currency, next, fx)
      ),
      international_forex: Math.round(
        convertCurrency(annualProfile.international_forex, currency, next, fx)
      ),
      general_offline: Math.round(
        convertCurrency(annualProfile.general_offline, currency, next, fx)
      ),
    });
    setCurrency(next);
  }

  function handleToggleWalletCard(cardId: string) {
    setWalletIds((prev) => {
      const next = prev.includes(cardId)
        ? prev.filter((id) => id !== cardId)
        : [...prev, cardId];
      try {
        localStorage.setItem(STORAGE_WALLET_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }

  function handleUpdateUtilization(cardId: string, next: WalletUtilization) {
    setUtilizationMap((prev) => {
      const updated = { ...prev, [cardId]: next };
      try {
        localStorage.setItem(STORAGE_UTIL_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage write errors
      }
      return updated;
    });
  }

  async function handleTriggerSync() {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/cron/sync-rewards", {
        method: "POST",
        headers: { "x-auric-manual-sync": "true" },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          summary: SyncRunSummary;
          cards: CreditCard[];
          changelog: RewardChangelogEntry[];
        };
        setLastSyncRun(data.summary);
        setCards(data.cards);
        setChangelog(data.changelog);
        setLatestSync(data.summary.completedAt);
      }
    } finally {
      setIsSyncing(false);
    }
  }

  const filteredCards = useMemo(() => {
    if (region === "ALL") return cards;
    return cards.filter(
      (c) => c.region === region || c.region === "GLOBAL"
    );
  }, [cards, region]);

  const rankings = useMemo(
    () =>
      rankCardsForSpend({
        cards: filteredCards,
        spendAmount,
        displayCurrency: currency,
        category,
        merchant,
        fx,
        walletIds,
        utilizationMap,
        useOptimalPartnerValue: usePartnerValue,
      }),
    [
      filteredCards,
      spendAmount,
      currency,
      category,
      merchant,
      fx,
      walletIds,
      utilizationMap,
      usePartnerValue,
    ]
  );

  const selectedBreakdown: RewardBreakdown | null = useMemo(() => {
    if (!selectedCardId) return null;
    return (
      rankings.find((r) => r.card.id === selectedCardId) ??
      rankCardsForSpend({
        cards,
        spendAmount,
        displayCurrency: currency,
        category,
        merchant,
        fx,
        walletIds,
        utilizationMap,
        useOptimalPartnerValue: usePartnerValue,
      }).find((r) => r.card.id === selectedCardId) ??
      null
    );
  }, [
    selectedCardId,
    rankings,
    cards,
    spendAmount,
    currency,
    category,
    merchant,
    fx,
    walletIds,
    utilizationMap,
    usePartnerValue,
  ]);

  return (
    <div className="min-h-screen bg-obsidian text-zinc-100">
      <AppHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currency={currency}
        onCurrencyChange={handleCurrencyChange}
        region={region}
        onRegionChange={setRegion}
        latestSync={latestSync}
        fx={fx}
        isSyncing={isSyncing}
        onOpenSyncModal={() => setSyncModalOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-7 sm:px-6 sm:pt-9">
          {activeTab === "optimizer" && (
            <motion.div
              key="tab-optimizer"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_PRIMARY}
              className="space-y-6"
            >
              {/* Refined Editorial Hero */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h1 className="text-3xl font-semibold tracking-[-0.035em] text-zinc-100 sm:text-4xl">
                    Every swipe, maximized.
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                    Real-time reward math across India & US metal flagships—with
                    live monthly cap overflow, tiered spend splits, and
                    automated bank MITC monitoring.
                  </p>
                </div>
                <p className="shrink-0 font-mono text-xs tabular-nums text-zinc-500">
                  {filteredCards.length} flagship cards active
                </p>
              </div>

              <DevaluationBanner changelog={changelog} />

              <SpendSimulator
                spendAmount={spendAmount}
                onSpendAmountChange={setSpendAmount}
                currency={currency}
                category={category}
                onCategoryChange={setCategory}
                merchant={merchant}
                onMerchantChange={setMerchant}
                usePartnerValue={usePartnerValue}
                onTogglePartnerValue={() => setUsePartnerValue((v) => !v)}
              />

              <CardWalletBar
                cards={filteredCards}
                walletIds={walletIds}
                onToggleCard={handleToggleWalletCard}
              />

              <RankingBoard
                rankings={rankings}
                currency={currency}
                usePartnerValue={usePartnerValue}
                onSelectCard={(b) => setSelectedCardId(b.card.id)}
              />
            </motion.div>
          )}

          {activeTab === "wallet" && (
            <motion.div
              key="tab-wallet"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_PRIMARY}
              className="space-y-6"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-champagne">
                    Tactile Metal Vault
                  </p>
                  <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-zinc-100">
                    Flagship Card Collection
                  </h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    Hover any card for 3D metallic sheen physics. Click to flip
                    180°, inspect transfer partners, or update monthly cap
                    utilization.
                  </p>
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCards.map((card) => {
                  const owned = walletIds.includes(card.id);
                  const bestVal = usePartnerValue
                    ? rankings.find((r) => r.card.id === card.id)
                        ?.bestPartnerEffectivePct ?? 0
                    : rankings.find((r) => r.card.id === card.id)
                        ?.effectiveReturnPct ?? 0;

                  return (
                    <div
                      key={card.id}
                      className="flex flex-col rounded-3xl border border-white/10 bg-elevated/50 p-4 transition-colors hover:border-white/20"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedCardId(card.id)}
                        className="w-full text-left"
                        aria-label={`Inspect ${card.name}`}
                      >
                        <CardVisual card={card} />
                      </button>

                      <div className="mt-4 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-zinc-100">
                            {card.name}
                          </h3>
                          <p className="text-[11px] text-zinc-400">
                            Fee: {formatMoney(card.annualFee, card.currency)}/yr
                            • FX {card.forexMarkupPct}%
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full border border-white/10 bg-obsidian px-2 py-0.5 font-mono text-[10px] tabular-nums text-champagne">
                          {bestVal.toFixed(1)}%
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3">
                        <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500">
                          <ShieldCheck className="h-3 w-3 text-emerald-400" />
                          {formatRelativeTime(card.lastSyncedAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleWalletCard(card.id)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors ${
                            owned
                              ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                              : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                          }`}
                        >
                          {owned ? (
                            <>
                              <Check className="h-3 w-3" /> In Wallet
                            </>
                          ) : (
                            <>
                              <Plus className="h-3 w-3" /> Add
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === "statement" && (
            <motion.div
              key="tab-statement"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_PRIMARY}
            >
              <StatementUploader
                cards={cards}
                currency={currency}
                onApplyToPortfolio={(profile) => {
                  setAnnualProfile(profile);
                  setActiveTab("portfolio");
                }}
              />
            </motion.div>
          )}

          {activeTab === "portfolio" && (
            <motion.div
              key="tab-portfolio"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_PRIMARY}
            >
              <PortfolioOptimizer
                cards={filteredCards}
                currency={currency}
                fx={fx}
                annualProfile={annualProfile}
                onUpdateProfile={setAnnualProfile}
              />
            </motion.div>
          )}
      </main>

      {/* Glassmorphic 3D Card Inspection Drawer */}
      <CardDrawer
        breakdown={selectedBreakdown}
        currency={currency}
        fx={fx}
        usePartnerValue={usePartnerValue}
        utilization={
          selectedCardId
            ? utilizationMap[selectedCardId] ?? {
                monthlySpendUsed: 0,
                monthlyPointsUsed: 0,
                annualSpendUsed: 0,
              }
            : {
                monthlySpendUsed: 0,
                monthlyPointsUsed: 0,
                annualSpendUsed: 0,
              }
        }
        onUpdateUtilization={handleUpdateUtilization}
        onClose={() => setSelectedCardId(null)}
      />

      {/* Automated Bank Sync Pipeline Modal */}
      <SyncStatusModal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        cards={cards}
        changelog={changelog}
        isSyncing={isSyncing}
        lastRun={lastSyncRun}
        onTriggerSync={() => void handleTriggerSync()}
      />
    </div>
  );
}
