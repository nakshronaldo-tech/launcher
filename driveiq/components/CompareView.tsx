'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Search, Trophy, ShieldCheck } from 'lucide-react';
import type { ScoredCar } from '@/lib/scoring';
import { formatCompactINR, formatINR, formatLakhs } from '@/lib/format';
import { CarImage } from './CarImage';

interface CompareViewProps {
  allScored: ScoredCar[];
  compareIds: string[];
  monthlyKm: number;
  onRemove: (carId: string) => void;
  onAdd: (carId: string) => void;
  onInspect: (scored: ScoredCar) => void;
}

export function CompareView({
  allScored,
  compareIds,
  monthlyKm,
  onRemove,
  onAdd,
  onInspect,
}: CompareViewProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');

  const compared = useMemo(
    () =>
      compareIds
        .map((id) => allScored.find((s) => s.car.id === id))
        .filter((x): x is ScoredCar => Boolean(x)),
    [compareIds, allScored]
  );

  const pickerList = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return allScored
      .filter((s) => !compareIds.includes(s.car.id))
      .filter(
        (s) =>
          !q ||
          s.car.brand.toLowerCase().includes(q) ||
          s.car.model.toLowerCase().includes(q) ||
          s.car.bodyType.toLowerCase().includes(q)
      )
      .slice(0, 30);
  }, [allScored, compareIds, pickerQuery]);

  const bestMatch = Math.max(...compared.map((c) => c.matchScore), 0);
  const lowestPrice = Math.min(...compared.map((c) => c.car.onRoadPriceDelhiLakhs), Infinity);
  const lowestMonthly = Math.min(...compared.map((c) => c.bestFuel.monthlyCost), Infinity);
  const maxSafety = Math.max(...compared.map((c) => c.car.safetyRatingStars), 0);
  const maxGc = Math.max(...compared.map((c) => c.car.groundClearanceMm), 0);
  const maxPower = Math.max(...compared.map((c) => c.car.powerBhp), 0);
  const maxBoot = Math.max(...compared.map((c) => c.car.bootSpaceL), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
            Side-by-Side Arena
          </p>
          <h2 className="font-display text-xl font-bold text-white">
            Compare Cars ({compared.length}/3)
          </h2>
        </div>
        {compared.length < 3 && (
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-glowCyan active:scale-95 transition-transform"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Car
          </button>
        )}
      </div>

      {/* Empty State */}
      {compared.length === 0 ? (
        <div className="glass-panel rounded-3xl p-8 text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400">
            <Plus className="h-7 w-7" />
          </div>
          <h3 className="font-display text-lg font-bold text-white">No cars selected yet</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
            Tap <strong className="text-slate-200">+ Compare</strong> on any car card or pick up to 3 Indian cars right here to compare specs & 5-year costs.
          </p>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-glowCyan active:scale-95"
          >
            <Plus className="h-4 w-4" />
            Pick Cars to Compare
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0">
          <div className="min-w-[540px] space-y-3">
            {/* Car Header Cards */}
            <div className="grid grid-cols-[120px_repeat(3,minmax(0,1fr))] gap-2.5">
              <div className="flex items-end pb-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                Metric
              </div>
              {compared.map((s) => (
                <div
                  key={s.car.id}
                  onClick={() => onInspect(s)}
                  className="relative overflow-hidden rounded-2xl glass-panel cursor-pointer group"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(s.car.id);
                    }}
                    aria-label={`Remove ${s.car.model}`}
                    className="absolute right-1.5 top-1.5 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-slate-200 hover:bg-red-500 hover:text-white transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  <div className="aspect-[16/10] w-full">
                    <CarImage
                      src={s.car.imageUrl}
                      alt={`${s.car.brand} ${s.car.model}`}
                      bodyType={s.car.bodyType}
                      accentColor={s.car.accentColor}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-cyan-400 truncate">
                      {s.car.brand}
                    </p>
                    <p className="font-display text-sm font-bold text-white truncate">
                      {s.car.model}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">{s.car.recommendedVariant}</p>
                  </div>
                </div>
              ))}
              {Array.from({ length: 3 - compared.length }).map((_, i) => (
                <button
                  key={`slot-${i}`}
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-slate-400 hover:border-cyan-400/50 hover:text-cyan-300 transition-colors"
                >
                  <Plus className="h-5 w-5" />
                  <span className="text-[11px] font-medium">Add Car</span>
                </button>
              ))}
            </div>

            {/* Spec Comparison Matrix */}
            <div className="glass-panel rounded-3xl overflow-hidden divide-y divide-white/[0.06]">
              {(
                [
                  {
                    label: 'Match Score',
                    render: (s: ScoredCar) => ({
                      val: `${s.matchScore}%`,
                      win: s.matchScore === bestMatch && compared.length > 1,
                    }),
                  },
                  {
                    label: 'On-Road (Delhi)',
                    render: (s: ScoredCar) => ({
                      val: formatLakhs(s.car.onRoadPriceDelhiLakhs),
                      win: s.car.onRoadPriceDelhiLakhs === lowestPrice && compared.length > 1,
                    }),
                  },
                  {
                    label: `Fuel (${monthlyKm}km/m)`,
                    render: (s: ScoredCar) => ({
                      val: `${formatINR(s.bestFuel.monthlyCost)}`,
                      sub: `${s.bestFuel.fuel} · ₹${s.bestFuel.costPerKm.toFixed(1)}/km`,
                      win: s.bestFuel.monthlyCost === lowestMonthly && compared.length > 1,
                    }),
                  },
                  {
                    label: '5-Yr Fuel Spend',
                    render: (s: ScoredCar) => ({
                      val: formatCompactINR(s.bestFuel.fiveYearCost),
                      win: s.bestFuel.monthlyCost === lowestMonthly && compared.length > 1,
                    }),
                  },
                  {
                    label: 'Safety Rating',
                    render: (s: ScoredCar) => ({
                      val: `${s.car.safetyRatingStars}★ ${s.car.safetyAgency === 'Bharat NCAP' ? 'BNCAP' : s.car.safetyAgency === 'Global NCAP' ? 'GNCAP' : s.car.safetyAgency === 'Euro NCAP' ? 'ENCAP' : ''}`,
                      win: s.car.safetyRatingStars === maxSafety && compared.length > 1,
                      icon: true,
                    }),
                  },
                  {
                    label: 'Ground Clear.',
                    render: (s: ScoredCar) => ({
                      val: `${s.car.groundClearanceMm} mm`,
                      win: s.car.groundClearanceMm === maxGc && compared.length > 1,
                    }),
                  },
                  {
                    label: 'Power / Torque',
                    render: (s: ScoredCar) => ({
                      val: `${s.car.powerBhp} bhp`,
                      sub: `${s.car.torqueNm} Nm`,
                      win: s.car.powerBhp === maxPower && compared.length > 1,
                    }),
                  },
                  {
                    label: 'Mileage / Range',
                    render: (s: ScoredCar) => ({
                      val: s.bestFuel.efficiencyLabel,
                      win: false,
                    }),
                  },
                  {
                    label: 'Seats / Boot',
                    render: (s: ScoredCar) => ({
                      val: `${s.car.seatingCapacity} Str · ${s.car.bootSpaceL}L`,
                      win: s.car.bootSpaceL === maxBoot && compared.length > 1,
                    }),
                  },
                  {
                    label: 'Gearboxes',
                    render: (s: ScoredCar) => ({
                      val: s.car.transmissions.join(', '),
                      win: false,
                    }),
                  },
                ] as Array<{
                  label: string;
                  render: (s: ScoredCar) => {
                    val: string;
                    sub?: string;
                    win: boolean;
                    icon?: boolean;
                  };
                }>
              ).map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-[120px_repeat(3,minmax(0,1fr))] gap-2 px-3 py-3 items-center text-xs"
                >
                  <span className="text-[11px] font-medium text-slate-400">{row.label}</span>
                  {compared.map((s) => {
                    const cell = row.render(s);
                    return (
                      <div
                        key={s.car.id}
                        className={`rounded-xl px-2 py-1.5 text-center tabular-nums ${
                          cell.win
                            ? 'bg-cyan-500/15 border border-cyan-500/35 text-cyan-200 font-bold'
                            : 'text-slate-200 font-medium'
                        }`}
                      >
                        <div className="inline-flex items-center gap-1 justify-center">
                          {cell.win && <Trophy className="h-3 w-3 text-amber-400 shrink-0" />}
                          {cell.icon && !cell.win && (
                            <ShieldCheck className="h-3 w-3 text-emerald-400 shrink-0" />
                          )}
                          <span>{cell.val}</span>
                        </div>
                        {cell.sub && (
                          <p className="text-[9.5px] text-slate-400 font-normal mt-0.5">
                            {cell.sub}
                          </p>
                        )}
                      </div>
                    );
                  })}
                  {Array.from({ length: 3 - compared.length }).map((_, i) => (
                    <div key={i} className="text-center text-slate-600">
                      —
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Car Picker Modal */}
      <AnimatePresence>
        {pickerOpen && (
          <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPickerOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 w-full sm:max-w-md max-h-[82dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#0D111B] border border-white/10 overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-white/[0.08]">
                <h3 className="font-display text-base font-bold text-white">Pick a Car</h3>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="rounded-full p-1.5 bg-white/5 text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-3 border-b border-white/[0.06]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={pickerQuery}
                    onChange={(e) => setPickerQuery(e.target.value)}
                    placeholder="Search any brand or model..."
                    className="w-full rounded-xl bg-slate-900 border border-white/10 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
                  />
                </div>
              </div>
              <div className="overflow-y-auto flex-1 p-2 space-y-1">
                {pickerList.map((s) => (
                  <button
                    key={s.car.id}
                    type="button"
                    onClick={() => {
                      onAdd(s.car.id);
                      setPickerOpen(false);
                      setPickerQuery('');
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-2xl p-2.5 hover:bg-white/[0.06] text-left transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-11 w-16 shrink-0 overflow-hidden rounded-xl">
                        <CarImage
                          src={s.car.imageUrl}
                          alt={s.car.model}
                          bodyType={s.car.bodyType}
                          accentColor={s.car.accentColor}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">
                          {s.car.brand} {s.car.model}
                        </p>
                        <p className="text-[10.5px] text-slate-400 tabular-nums">
                          {formatLakhs(s.car.onRoadPriceDelhiLakhs)} · {s.car.bodyType}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-cyan-500/15 px-2.5 py-1 text-[10.5px] font-bold text-cyan-300 tabular-nums">
                      {s.matchScore}%
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
