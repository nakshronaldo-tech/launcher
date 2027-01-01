"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { SPRING_TILT } from "@/lib/motion";
import type { CreditCard } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CardVisualProps {
  card: CreditCard;
  compact?: boolean;
  interactive?: boolean;
  className?: string;
  showBack?: boolean;
  badgeText?: string;
}

function EmvChip({ tone }: { tone: "gold" | "silver" | "bronze" }) {
  const palette =
    tone === "gold"
      ? { base: "#E3C56B", mid: "#C69E3B", line: "#7B5E17" }
      : tone === "bronze"
      ? { base: "#D9AE7E", mid: "#B07D4B", line: "#634321" }
      : { base: "#E4E6EA", mid: "#B9BEC6", line: "#69707B" };

  return (
    <svg
      viewBox="0 0 46 34"
      className="h-7 w-10 shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`chip-${tone}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.base} />
          <stop offset="55%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.base} />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="44"
        height="32"
        rx="6"
        fill={`url(#chip-${tone})`}
        stroke={palette.line}
        strokeWidth="1"
      />
      <path
        d="M1 12H15M1 22H15M31 12H45M31 22H45M15 1V33M31 1V33M15 17H31"
        stroke={palette.line}
        strokeWidth="1"
        strokeOpacity="0.65"
        fill="none"
      />
      <rect
        x="16.5"
        y="11"
        width="13"
        height="12"
        rx="2.5"
        fill="none"
        stroke={palette.line}
        strokeWidth="0.9"
        strokeOpacity="0.55"
      />
    </svg>
  );
}

function ContactlessIcon({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 opacity-70"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8.5 15.5a5 5 0 0 0 0-7"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M12 18a8.5 8.5 0 0 0 0-12"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M15.5 20.5a12 12 0 0 0 0-17"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function NetworkLogo({
  network,
  isLightCard,
}: {
  network: CreditCard["network"];
  isLightCard: boolean;
}) {
  if (network === "MASTERCARD_WORLD_ELITE") {
    return (
      <div className="flex flex-col items-end">
        <div className="flex items-center">
          <span className="h-5 w-5 rounded-full bg-[#EB001B]/90" />
          <span className="-ml-2.5 h-5 w-5 rounded-full bg-[#F79E1B]/90" />
        </div>
        <span
          className={cn(
            "mt-0.5 text-[7px] font-medium uppercase tracking-[0.2em]",
            isLightCard ? "text-zinc-800" : "text-white/75"
          )}
        >
          world elite
        </span>
      </div>
    );
  }

  if (network === "AMEX") {
    return (
      <div className="rounded border border-zinc-900/30 bg-zinc-900/90 px-2 py-1 text-right">
        <span className="block text-[9px] font-bold leading-none tracking-[0.16em] text-zinc-100">
          AMEX
        </span>
        <span className="block text-[6px] uppercase tracking-[0.15em] text-zinc-400">
          platinum
        </span>
      </div>
    );
  }

  const label =
    network === "VISA_INFINITE" ? "INFINITE" : "SIGNATURE";

  return (
    <div className="flex flex-col items-end">
      <span
        className={cn(
          "font-sans text-[15px] font-extrabold italic leading-none tracking-[-0.04em]",
          isLightCard ? "text-zinc-900" : "text-white"
        )}
      >
        VISA
      </span>
      <span
        className={cn(
          "mt-0.5 text-[7px] font-medium uppercase tracking-[0.24em]",
          isLightCard ? "text-zinc-700" : "text-white/70"
        )}
      >
        {label}
      </span>
    </div>
  );
}

export function CardVisual({
  card,
  compact = false,
  interactive = true,
  className,
  showBack = false,
  badgeText,
}: CardVisualProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateXRaw = useTransform(mouseY, [0, 1], [10, -10]);
  const rotateYRaw = useTransform(mouseX, [0, 1], [-12, 12]);
  const rotateX = useSpring(rotateXRaw, SPRING_TILT);
  const rotateY = useSpring(rotateYRaw, SPRING_TILT);

  const sheenX = useTransform(mouseX, [0, 1], [10, 90]);
  const sheenY = useTransform(mouseY, [0, 1], [10, 90]);
  const sheenBackground = useMotionTemplate`radial-gradient(240px circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.22), rgba(212,175,55,0.06) 40%, transparent 72%)`;

  const isLightCard = card.aesthetic.theme === "platinum-silver";
  const isCarbon = card.aesthetic.theme === "emerald-carbon";

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.min(1, Math.max(0, x)));
    mouseY.set(Math.min(1, Math.max(0, y)));
  }

  function handlePointerLeave() {
    mouseX.set(0.5);
    mouseY.set(0.5);
  }

  const surfaceStyle: React.CSSProperties = {
    background: `linear-gradient(135deg, ${card.aesthetic.primaryHex} 0%, ${card.aesthetic.secondaryHex} 68%, ${card.aesthetic.primaryHex} 100%)`,
    color: card.aesthetic.textHex,
  };

  if (showBack) {
    return (
      <div
        className={cn(
          "card-grain relative aspect-[1.586/1] w-full overflow-hidden rounded-2xl border border-white/15 shadow-card",
          className
        )}
        style={surfaceStyle}
      >
        <div className="mt-5 h-9 w-full bg-black/80" />
        <div className="px-5 pt-4">
          <div className="flex items-center gap-3">
            <div className="h-7 flex-1 rounded bg-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] opacity-75">
              AUTHORIZED SIGNATURE
            </div>
            <div className="rounded bg-white/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-zinc-950">
              •••
            </div>
          </div>
          <div className="mt-5 flex items-start justify-between text-[10px] opacity-80">
            <div>
              <p className="font-medium uppercase tracking-[0.16em]">
                {card.issuer}
              </p>
              <p className="mt-1 max-w-[200px] leading-relaxed opacity-75">
                {card.aesthetic.finish} • FX Markup {card.forexMarkupPct}%
                {card.forexNetRebatePct > 0
                  ? ` (−${card.forexNetRebatePct}% rebate)`
                  : ""}
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-current/20 px-2 py-0.5 text-[9px] font-medium">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="perspective-1200 w-full">
      <motion.div
        ref={ref}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          background: surfaceStyle.background,
          color: surfaceStyle.color,
          rotateX: interactive ? rotateX : 0,
          rotateY: interactive ? rotateY : 0,
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "card-grain group relative flex aspect-[1.586/1] w-full select-none flex-col justify-between overflow-hidden rounded-2xl border shadow-card transition-shadow duration-300",
          isLightCard ? "border-zinc-900/20" : "border-white/15",
          compact ? "p-3" : "p-4",
          className
        )}
      >
        {/* Carbon fiber overlay for ICICI Emeralde Private Metal */}
        {isCarbon && (
          <div className="card-carbon pointer-events-none absolute inset-0 opacity-60" />
        )}

        {/* Geometric laser etching accents tailored by material */}
        {card.aesthetic.theme === "obsidian-gold" && (
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-20 blur-2xl"
            style={{ background: card.aesthetic.accentHex }}
          />
        )}
        {card.aesthetic.theme === "platinum-silver" && (
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-zinc-900/15" />
        )}
        {card.aesthetic.theme === "palladium-metal" && (
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-35deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 10px)",
            }}
          />
        )}
        {card.aesthetic.theme === "burgundy-silver" && (
          <div
            className="pointer-events-none absolute -bottom-16 -right-10 h-44 w-44 rounded-full opacity-20 blur-2xl"
            style={{ background: "#E5A0B6" }}
          />
        )}
        {card.aesthetic.theme === "cobalt-matte" && (
          <div
            className="pointer-events-none absolute -right-10 top-6 h-36 w-36 rounded-full opacity-30 blur-2xl"
            style={{ background: "#3B82F6" }}
          />
        )}
        {card.aesthetic.theme === "sapphire-metallic" && (
          <div
            className="pointer-events-none absolute -left-8 -bottom-12 h-40 w-40 rounded-full opacity-25 blur-2xl"
            style={{ background: "#60A5FA" }}
          />
        )}
        {card.aesthetic.theme === "navy-bronze" && (
          <div
            className="pointer-events-none absolute -right-14 -bottom-12 h-44 w-44 rounded-full opacity-20 blur-2xl"
            style={{ background: "#C08E57" }}
          />
        )}

        {/* Dynamic metallic/holographic cursor-tracking sheen */}
        {interactive && (
          <motion.div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: sheenBackground }}
          />
        )}

        {/* Top Row: Issuer + Tier */}
        <div className="relative z-10 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p
              className={cn(
                "truncate font-semibold uppercase tracking-[0.16em]",
                compact ? "text-[7px]" : "text-[9px]",
                isLightCard ? "text-zinc-700" : "opacity-75"
              )}
            >
              {card.issuer}
            </p>
            <p
              className={cn(
                "mt-0.5 truncate font-semibold leading-tight tracking-[-0.02em]",
                compact ? "text-[10px]" : "text-[13px]"
              )}
            >
              {card.name.replace(card.issuer, "").replace(/^Bank\s+/i, "").trim() ||
                card.name}
            </p>
          </div>
          {badgeText ? (
            <span
              className={cn(
                "shrink-0 rounded-full border px-2 py-0.5 text-[8px] font-medium uppercase tracking-[0.12em]",
                isLightCard
                  ? "border-zinc-900/20 bg-zinc-900/10 text-zinc-900"
                  : "border-white/20 bg-black/30 text-white/90"
              )}
            >
              {badgeText}
            </span>
          ) : (
            <ContactlessIcon color={card.aesthetic.textHex} />
          )}
        </div>

        {/* Middle Row: EMV Chip */}
        <div className="relative z-10 flex items-center gap-2.5">
          <EmvChip tone={card.aesthetic.chipTone} />
          {!compact && (
            <span
              className="h-px flex-1 opacity-20"
              style={{ background: card.aesthetic.accentHex }}
            />
          )}
        </div>

        {/* Bottom Row: Embossed Digits + Network */}
        <div className="relative z-10 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p
              className={cn(
                "truncate font-mono tabular-nums tracking-[0.14em]",
                compact ? "text-[8px]" : "text-[11px]",
                isLightCard ? "text-zinc-900/85" : "text-white/85"
              )}
            >
              {compact ? `•••• ${card.lastFour}` : `•••• •••• •••• ${card.lastFour}`}
            </p>
            {!compact && (
              <p
                className={cn(
                  "mt-0.5 truncate text-[8px] font-medium uppercase tracking-[0.18em]",
                  isLightCard ? "text-zinc-700" : "opacity-65"
                )}
              >
                {card.holderName}
              </p>
            )}
          </div>
          <div className={cn("shrink-0 origin-bottom-right", compact && "scale-75")}>
            <NetworkLogo network={card.network} isLightCard={isLightCard} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
