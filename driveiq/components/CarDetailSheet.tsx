'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldCheck,
  Mountain,
  Gauge,
  Users,
  Briefcase,
  Ruler,
  Fuel,
  Check,
  Plus,
  Sparkles,
  Zap,
  Volume2,
  Monitor,
  Smartphone,
  Camera,
  Wind,
  Sun,
  Radar,
  Armchair,
} from 'lucide-react';
import type { ScoredCar } from '@/lib/scoring';
import { formatCompactINR, formatINR, formatLakhs, FUEL_COLORS } from '@/lib/format';
import { CarImage } from './CarImage';

interface CarDetailSheetProps {
  scored: ScoredCar | null;
  monthlyKm: number;
  totalExchangeLakhs: number;
  maxCashBudget: number;
  isCompared: boolean;
  canAddCompare: boolean;
  onClose: () => void;
  onToggleCompare: (carId: string) => void;
}

export function CarDetailSheet({
  scored,
  monthlyKm,
  totalExchangeLakhs,
  maxCashBudget,
  isCompared,
  canAddCompare,
  onClose,
  onToggleCompare,
}: CarDetailSheetProps) {
  useEffect(() => {
    if (!scored) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [scored, onClose]);

  const car = scored?.car;
  const hasExchange = totalExchangeLakhs > 0;
  const netPayableLakhs = car ? Math.max(0, car.onRoadPriceDelhiLakhs - totalExchangeLakhs) : 0;
  const isUnlockedByExchange =
    Boolean(car) &&
    hasExchange &&
    (car?.onRoadPriceDelhiLakhs ?? 0) > maxCashBudget &&
    (car?.onRoadPriceDelhiLakhs ?? 0) <= maxCashBudget + totalExchangeLakhs;

  return (
    <AnimatePresence>
      {scored && car && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={`${car.brand} ${car.model} details`}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Bottom Sheet / Desktop Modal */}
          <motion.div
            initial={{ y: '100%', opacity: 0.7 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.5 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="relative z-10 w-full sm:max-w-xl max-h-[90dvh] flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-3xl bg-[#0D111B] border border-white/10 shadow-[0_-10px_50px_rgba(0,0,0,0.8)]"
          >
            {/* Drag handle bar (mobile cue) */}
            <div className="sm:hidden absolute top-2 inset-x-0 z-30 flex justify-center pointer-events-none">
              <div className="h-1 w-10 rounded-full bg-white/40" />
            </div>

            {/* Scrollable content */}
            <div className="overflow-y-auto flex-1">
              {/* Hero Photo */}
              <div className="relative aspect-[16/9] w-full">
                {/* Close button anchored inside hero photo */}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close detail sheet"
                  className="absolute right-3.5 top-3.5 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 text-slate-200 hover:bg-slate-800 active:scale-90 transition-all"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
                <CarImage
                  src={car.imageUrl}
                  alt={`${car.brand} ${car.model}`}
                  bodyType={car.bodyType}
                  accentColor={car.accentColor}
                  priority
                  className="h-full w-full"
                />
                <div className="absolute left-4 bottom-3 right-4 flex items-end justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                        {car.brand}
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-slate-200">
                        {car.bodyType}
                      </span>
                      {isUnlockedByExchange && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[9.5px] font-bold text-slate-950">
                          <Sparkles className="h-2.5 w-2.5" />
                          Unlocked via Exchange
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-2xl font-bold text-white leading-tight">
                      {car.model}
                    </h2>
                    <p className="text-xs text-slate-300">{car.recommendedVariant}</p>
                  </div>
                  <div className="rounded-2xl bg-cyan-500/20 border border-cyan-400/40 backdrop-blur-md px-3 py-1.5 text-center shrink-0">
                    <span className="block text-[9.5px] uppercase tracking-wider text-cyan-200">
                      Match
                    </span>
                    <span className="font-display text-lg font-bold text-cyan-300 tabular-nums">
                      {scored.matchScore}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-5">
                {/* Price Range & Exchange Deduction Summary */}
                <div className="rounded-2xl bg-slate-900/70 border border-white/[0.07] p-3.5 space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-[10.5px] uppercase tracking-wider text-slate-400">
                        Full On-Road Price (Delhi)
                      </span>
                      <p className="font-display text-2xl font-bold text-white tabular-nums">
                        {formatLakhs(car.onRoadPriceDelhiLakhs)}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10.5px] uppercase tracking-wider text-slate-400">
                        Best Fuel Spend
                      </span>
                      <p className="font-display text-xl font-bold text-amber-400 tabular-nums">
                        {formatINR(scored.bestFuel.monthlyCost)}/mo
                      </p>
                    </div>
                  </div>

                  {hasExchange && (
                    <div className="rounded-xl bg-cyan-500/12 border border-cyan-400/35 px-3 py-2 flex items-center justify-between gap-2 tabular-nums">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider font-semibold text-cyan-200">
                          Net Payable After Exchange
                        </p>
                        <p className="text-[11px] text-slate-300">
                          {formatLakhs(car.onRoadPriceDelhiLakhs)} − {formatLakhs(totalExchangeLakhs)} trade-in
                        </p>
                      </div>
                      <p className="font-display text-xl font-bold text-cyan-300">
                        {formatLakhs(netPayableLakhs)}
                      </p>
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
                      <span>Base: {formatLakhs(car.priceRangeLakhs[0])}</span>
                      <span>Top: {formatLakhs(car.priceRangeLakhs[1])}</span>
                    </div>
                    <div className="relative h-2 rounded-full bg-slate-800">
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500/40 to-amber-500/40" />
                      <div
                        className="absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-white border-2 border-cyan-400 shadow-glowCyan"
                        style={{
                          left: `calc(${Math.min(
                            96,
                            Math.max(
                              4,
                              ((car.onRoadPriceDelhiLakhs - car.priceRangeLakhs[0]) /
                                Math.max(0.5, car.priceRangeLakhs[1] - car.priceRangeLakhs[0])) *
                                100
                            )
                          )}% - 7px)`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Why It Fits */}
                <div className="flex items-center gap-2 rounded-2xl bg-cyan-500/[0.08] border border-cyan-500/20 px-3.5 py-2.5 text-xs text-slate-200">
                  <Sparkles className="h-4 w-4 text-cyan-400 shrink-0" />
                  <span>{scored.recommendedReason}</span>
                </div>

                {/* Structured Features & Tech Checklist */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Features &amp; Tech Breakdown
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      {
                        icon: Volume2,
                        label: 'Audio System',
                        val: car.audioSystem,
                        ok: car.hasPremiumAudio,
                      },
                      {
                        icon: Monitor,
                        label: 'Display',
                        val: car.screenSizeInches > 0 ? `${car.screenSizeInches}" Screen` : 'Basic Cluster',
                        ok: car.screenSizeInches >= 10.25,
                      },
                      {
                        icon: Smartphone,
                        label: 'Wireless AA/CP',
                        val: car.wirelessCarPlay ? 'Supported' : 'Wired / None',
                        ok: car.wirelessCarPlay,
                      },
                      {
                        icon: Camera,
                        label: '360° Camera',
                        val: car.camera360 ? 'Included' : 'Rear Cam Only',
                        ok: car.camera360,
                      },
                      {
                        icon: Wind,
                        label: 'Vent. Seats',
                        val: car.ventilatedSeats ? 'Available' : 'Not Available',
                        ok: car.ventilatedSeats,
                      },
                      {
                        icon: Sun,
                        label: 'Sunroof',
                        val: car.sunroofType,
                        ok: car.sunroofType !== 'None',
                      },
                      {
                        icon: Radar,
                        label: 'ADAS Level 2',
                        val: car.adasLevel2 ? 'Yes (L2 Suite)' : car.hasAdas ? 'Level 1' : 'No',
                        ok: car.adasLevel2,
                      },
                      {
                        icon: ShieldCheck,
                        label: 'Safety Stars',
                        val: `${car.safetyStars}/5 ${car.safetyAgency === 'Not Tested' ? '' : 'NCAP'}`,
                        ok: car.safetyStars >= 5,
                      },
                      {
                        icon: Armchair,
                        label: 'Rear Comfort',
                        val: `${car.rearComfortScore}/10`,
                        ok: car.rearComfortScore >= 8,
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className={`rounded-xl border p-2.5 space-y-0.5 ${
                            item.ok
                              ? 'bg-cyan-500/[0.08] border-cyan-500/25'
                              : 'bg-slate-900/50 border-white/[0.05] opacity-70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <Icon className={`h-3.5 w-3.5 ${item.ok ? 'text-cyan-400' : 'text-slate-500'}`} />
                            {item.ok && <Check className="h-3 w-3 text-emerald-400" />}
                          </div>
                          <p className="text-[9.5px] text-slate-400">{item.label}</p>
                          <p className="text-[11px] font-semibold text-white truncate">{item.val}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Terrain Breakdown Bars */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Terrain Suitability Breakdown
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { label: 'City Traffic', score: scored.terrainBreakdown.city, color: 'bg-cyan-400' },
                        { label: 'Village / Bad Roads', score: scored.terrainBreakdown.village, color: 'bg-amber-400' },
                        { label: 'Highway', score: scored.terrainBreakdown.highway, color: 'bg-emerald-400' },
                        { label: 'Expressway', score: scored.terrainBreakdown.expressway, color: 'bg-sky-400' },
                      ] as const
                    ).map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl bg-slate-900/60 border border-white/[0.06] p-2.5 space-y-1.5"
                      >
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-300">{item.label}</span>
                          <span className="font-bold text-white tabular-nums">{item.score}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.score}%` }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            className={`h-full rounded-full ${item.color}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Key Specs Grid */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Key Specifications
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      {
                        icon: ShieldCheck,
                        label: car.safetyAgency,
                        value: `${car.safetyRatingStars} / 5 Star`,
                        tint: 'text-emerald-400',
                      },
                      {
                        icon: Mountain,
                        label: 'Ground Clear.',
                        value: `${car.groundClearanceMm} mm`,
                        tint: 'text-amber-400',
                      },
                      {
                        icon: Gauge,
                        label: 'Power / Torque',
                        value: `${car.powerBhp} bhp / ${car.torqueNm} Nm`,
                        tint: 'text-cyan-400',
                      },
                      {
                        icon: Users,
                        label: 'Seating',
                        value: `${car.seatingCapacity} Seats`,
                        tint: 'text-slate-300',
                      },
                      {
                        icon: Briefcase,
                        label: 'Boot Space',
                        value: `${car.bootSpaceL} L`,
                        tint: 'text-slate-300',
                      },
                      {
                        icon: Ruler,
                        label: 'Length',
                        value: `${(car.lengthMm / 1000).toFixed(2)} m`,
                        tint: 'text-slate-300',
                      },
                    ].map((spec) => {
                      const Icon = spec.icon;
                      return (
                        <div
                          key={spec.label}
                          className="rounded-xl bg-slate-900/60 border border-white/[0.06] p-2.5 space-y-1"
                        >
                          <Icon className={`h-3.5 w-3.5 ${spec.tint}`} />
                          <p className="text-[10px] text-slate-400 truncate">{spec.label}</p>
                          <p className="text-[11.5px] font-semibold text-white tabular-nums leading-tight">
                            {spec.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 5-Year Fuel Math Table */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      5-Year Fuel Math ({monthlyKm.toLocaleString('en-IN')} km/mo)
                    </h3>
                    <span className="text-[10px] text-slate-500">Delhi rates</span>
                  </div>
                  <div className="space-y-2">
                    {scored.allFuelCosts.map((fc, idx) => (
                      <div
                        key={fc.fuel}
                        className={`flex items-center justify-between rounded-2xl border p-3 ${
                          idx === 0
                            ? 'bg-cyan-500/[0.08] border-cyan-500/30'
                            : 'bg-slate-900/60 border-white/[0.06]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-xl"
                            style={{
                              backgroundColor: `${FUEL_COLORS[fc.fuel] ?? '#06B6D4'}22`,
                              color: FUEL_COLORS[fc.fuel] ?? '#06B6D4',
                            }}
                          >
                            {fc.fuel === 'EV' ? (
                              <Zap className="h-4 w-4" />
                            ) : (
                              <Fuel className="h-4 w-4" />
                            )}
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                              {fc.fuel}
                              {idx === 0 && (
                                <span className="rounded-full bg-cyan-500/25 px-1.5 py-[1px] text-[9.5px] text-cyan-300">
                                  Cheapest
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-slate-400 tabular-nums">
                              {fc.efficiencyLabel} · ₹{fc.costPerKm.toFixed(2)}/km
                            </p>
                          </div>
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="text-xs font-bold text-white">
                            {formatINR(fc.monthlyCost)}/mo
                          </p>
                          <p className="text-[10.5px] text-amber-400 font-medium">
                            5-yr: {formatCompactINR(fc.fiveYearCost)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gearboxes & Key Highlights */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Cabin Tech &amp; Highlights
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {car.keyHighlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-full bg-white/[0.06] border border-white/[0.08] px-3 py-1 text-xs text-slate-200"
                      >
                        {h}
                      </span>
                    ))}
                    {car.transmissions.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-amber-500/10 border border-amber-500/25 px-3 py-1 text-xs text-amber-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Featured Finish: <span className="text-slate-300">{car.paintName}</span>
                    {car.batteryKwh ? ` · Battery: ${car.batteryKwh} kWh` : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* Sticky Bottom Action Bar */}
            <div className="p-3.5 sm:p-4 bg-[#0B0F18]/95 border-t border-white/[0.08] flex items-center gap-2.5 pb-safe">
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/[0.1] active:scale-95 transition-all"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => onToggleCompare(car.id)}
                disabled={!isCompared && !canAddCompare}
                className={`flex-1 flex items-center justify-center gap-2 rounded-2xl py-3 px-4 text-sm font-semibold transition-all active:scale-95 ${
                  isCompared
                    ? 'bg-amber-500 text-slate-950 shadow-glowAmber'
                    : canAddCompare
                    ? 'bg-cyan-500 text-slate-950 shadow-glowCyan hover:bg-cyan-400'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                {isCompared ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {isCompared
                  ? 'Added to Compare'
                  : canAddCompare
                  ? 'Add to Compare (Max 3)'
                  : 'Compare Tray Full (3/3)'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
