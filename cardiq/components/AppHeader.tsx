"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, RefreshCw } from "lucide-react";
import { formatRelativeTime } from "@/lib/cards/catalog";
import { SPRING_SNAPPY } from "@/lib/motion";
import type { CurrencyCode, FxRatePayload, RegionFilter } from "@/lib/types";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export type ActiveTab = "optimizer" | "wallet" | "statement" | "portfolio";

interface AppHeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  region: RegionFilter;
  onRegionChange: (region: RegionFilter) => void;
  latestSync: string;
  fx: FxRatePayload;
  isSyncing: boolean;
  onOpenSyncModal: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: "optimizer", label: "Optimizer" },
  { id: "wallet", label: "3D Wallet" },
  { id: "statement", label: "Statement OCR" },
  { id: "portfolio", label: "Portfolio" },
];

export function AppHeader({
  activeTab,
  onTabChange,
  currency,
  onCurrencyChange,
  region,
  onRegionChange,
  latestSync,
  fx,
  isSyncing,
  onOpenSyncModal,
}: AppHeaderProps) {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setIsInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  async function handleInstallClick() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      setInstallPrompt(null);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand Mark */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200/30 bg-gradient-to-br from-[#2A2213] to-[#121215] shadow-inner">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-champagne" fill="none">
              <path
                d="M12 3L20 12L12 21L4 12L12 3Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-[-0.02em] text-zinc-100">
                Auric
              </span>
              <span className="hidden rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline-block">
                1 USD = ₹{fx.usdToInr.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs with shared layoutId indicator */}
        <nav
          className="flex items-center gap-1 rounded-full border border-white/10 bg-elevated/80 p-1"
          aria-label="Primary sections"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active ? "text-zinc-950" : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-zinc-100"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Region, Currency, Install App, Live Sync Badge */}
        <div className="flex items-center gap-2">
          {/* Region filter */}
          <div className="hidden items-center rounded-full border border-white/10 bg-elevated/70 p-0.5 md:flex">
            {(["ALL", "IN", "US"] as RegionFilter[]).map((code) => {
              const active = region === code;
              const label =
                code === "ALL" ? "Global" : code === "IN" ? "India" : "US";
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onRegionChange(code)}
                  className={`relative rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active ? "text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-region-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-white/10"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Currency Switcher */}
          <div className="flex items-center rounded-full border border-white/10 bg-elevated/70 p-0.5">
            {(["INR", "USD"] as CurrencyCode[]).map((code) => {
              const active = currency === code;
              return (
                <button
                  key={code}
                  id={`currency-${code.toLowerCase()}`}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`relative rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                    active ? "text-champagne" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-currency-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-amber-200/10"
                    />
                  )}
                  <span className="relative z-10">
                    {code === "INR" ? "₹ INR" : "$ USD"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sleek PWA Install App Button (shown when beforeinstallprompt is available) */}
          {!isInstalled && installPrompt && (
            <motion.button
              id="pwa-install-btn"
              type="button"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={SPRING_SNAPPY}
              onClick={() => void handleInstallClick()}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-amber-200/10 px-3 py-1.5 text-[11px] font-medium text-champagne transition-colors hover:border-amber-200/55 hover:bg-amber-200/15"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Install App</span>
              <span className="sm:hidden">Install</span>
            </motion.button>
          )}

          {/* Live Sync Pulse Badge */}
          <button
            id="open-sync-modal"
            type="button"
            onClick={onOpenSyncModal}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-elevated/80 px-3 py-1.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/10"
          >
            {isSyncing ? (
              <RefreshCw className="h-3 w-3 animate-spin text-champagne" />
            ) : (
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
            )}
            <span className="hidden sm:inline">
              Live Synced • {formatRelativeTime(latestSync)}
            </span>
            <span className="sm:hidden">Synced</span>
          </button>
        </div>
      </div>
    </header>
  );
}
