"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ChevronDown, ExternalLink } from "lucide-react";
import { formatRelativeTime } from "@/lib/cards/catalog";
import type { RewardChangelogEntry } from "@/lib/types";

interface DevaluationBannerProps {
  changelog: RewardChangelogEntry[];
}

export function DevaluationBanner({ changelog }: DevaluationBannerProps) {
  const [expanded, setExpanded] = useState(false);

  const devaluation = changelog.find((c) => c.severity === "devaluation");
  if (!devaluation) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-amber-300/20 bg-amber-300/[0.05] backdrop-blur-md">
      <button
        id="devaluation-banner-toggle"
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-amber-300/[0.04]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-300/15 text-amber-200">
            <AlertTriangle className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-200">
                Devaluation Alert
              </span>
              <span className="truncate text-xs font-medium text-zinc-100">
                {devaluation.cardName} — {devaluation.title}
              </span>
              <span className="hidden text-[11px] text-zinc-400 sm:inline">
                • {formatRelativeTime(devaluation.detectedAt)}
              </span>
            </div>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-amber-200/80 transition-transform duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-amber-300/15"
          >
            <div className="grid gap-3 px-4 py-3.5 md:grid-cols-3">
              {changelog.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/10 bg-[#0D0D10]/80 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-zinc-100">
                      {item.cardName}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${
                        item.severity === "devaluation"
                          ? "bg-amber-400/15 text-amber-200"
                          : item.severity === "upgrade"
                          ? "bg-emerald-400/15 text-emerald-300"
                          : "bg-white/10 text-zinc-300"
                      }`}
                    >
                      {item.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                    {item.summary}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="truncate text-zinc-500 line-through">
                      {item.previousValue}
                    </span>
                    <span className="truncate text-zinc-200">
                      {item.newValue}
                    </span>
                  </div>
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[10px] text-champagne hover:underline"
                  >
                    Official Source <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
