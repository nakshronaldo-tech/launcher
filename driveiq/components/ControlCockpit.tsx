'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  SlidersHorizontal,
  ChevronDown,
  Building2,
  Mountain,
  Route,
  Gauge,
  Sparkles,
  RotateCcw,
  RefreshCw,
  Gift,
} from 'lucide-react';
import {
  ALL_BODY_TYPES,
  type BodyType,
  type FeatureKey,
  type FuelType,
} from '@/data/indianCars';
import { FEATURE_FILTERS } from '@/lib/features';
import { formatLakhs } from '@/lib/format';
import { BudgetDualSlider } from './BudgetDualSlider';
import { AnimatedNumber } from './AnimatedNumber';
import { recommendFuelForRunning, type TerrainWeights } from '@/lib/scoring';

export type TransmissionFilter = 'all' | 'auto' | 'manual';
export type SeatingFilter = 'all' | '5' | '7';

export interface FilterState {
  minBudget: number;
  maxBudget: number;
  exchangeValueLakhs: number;
  includeExchangeBonus: boolean;
  monthlyKm: number;
  terrain: TerrainWeights;
  searchQuery: string;
  transmission: TransmissionFilter;
  fuel: FuelType | 'auto';
  bodyType: BodyType | 'all';
  seating: SeatingFilter;
  selectedFeatures: FeatureKey[];
}

interface ControlCockpitProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  matchCount: number;
  totalCount: number;
  unlockedCount: number;
  mode: 'best' | 'all';
}

const EXCHANGE_PRESETS: Array<{ label: string; value: number }> = [
  { label: 'None', value: 0 },
  { label: '₹1.5L', value: 1.5 },
  { label: '₹3L', value: 3 },
  { label: '₹5L', value: 5 },
  { label: '₹8L', value: 8 },
];

const RUNNING_PRESETS = [
  { label: 'Light <300 km', value: 250 },
  { label: 'Moderate 800 km', value: 800 },
  { label: 'Heavy 1,500+ km', value: 1600 },
  { label: 'Road-Trip 2,500 km', value: 2500 },
];

const TERRAIN_META: Array<{
  key: keyof TerrainWeights;
  label: string;
  hint: string;
  icon: React.ElementType;
  accent: string;
  barClass: string;
}> = [
  {
    key: 'city',
    label: 'City Traffic',
    hint: 'Smooth auto, compact, 360°',
    icon: Building2,
    accent: 'text-cyan-400',
    barClass: 'bg-cyan-400',
  },
  {
    key: 'village',
    label: 'Village / Bad Roads',
    hint: 'GC ≥190mm, rugged susp.',
    icon: Mountain,
    accent: 'text-amber-400',
    barClass: 'bg-amber-400',
  },
  {
    key: 'highway',
    label: 'Highway',
    hint: 'Torque, 4/5★ safety',
    icon: Route,
    accent: 'text-emerald-400',
    barClass: 'bg-emerald-400',
  },
  {
    key: 'expressway',
    label: 'Expressway',
    hint: '100–120 km/h, ADAS, NVH',
    icon: Gauge,
    accent: 'text-sky-400',
    barClass: 'bg-sky-400',
  },
];

const FUEL_PILLS: Array<{ id: FuelType | 'auto'; label: string }> = [
  { id: 'auto', label: 'Auto-Rec' },
  { id: 'Petrol', label: 'Petrol' },
  { id: 'Diesel', label: 'Diesel' },
  { id: 'CNG', label: 'CNG' },
  { id: 'Strong Hybrid', label: 'Hybrid' },
  { id: 'EV', label: 'EV' },
];

export function ControlCockpit({
  filters,
  onChange,
  onReset,
  matchCount,
  totalCount,
  unlockedCount,
  mode,
}: ControlCockpitProps) {
  const [expanded, setExpanded] = useState(mode === 'best');
  const [exchangeOpen, setExchangeOpen] = useState(false);

  const bonusLakhs = filters.includeExchangeBonus ? 0.3 : 0;
  const totalExchangeLakhs = filters.exchangeValueLakhs + bonusLakhs;
  const totalMaxBudget = filters.maxBudget + totalExchangeLakhs;

  const hasActiveFilters =
    filters.searchQuery.trim().length > 0 ||
    filters.transmission !== 'all' ||
    filters.fuel !== 'auto' ||
    filters.bodyType !== 'all' ||
    filters.seating !== 'all' ||
    filters.selectedFeatures.length > 0 ||
    totalExchangeLakhs > 0 ||
    filters.minBudget !== 4 ||
    filters.maxBudget !== 30;

  const fuelRec = recommendFuelForRunning(filters.monthlyKm);

  const terrainSum =
    filters.terrain.city +
    filters.terrain.village +
    filters.terrain.highway +
    filters.terrain.expressway;

  const pctOf = (k: keyof TerrainWeights) =>
    terrainSum > 0 ? Math.round((filters.terrain[k] / terrainSum) * 100) : 25;

  const applyTerrainPreset = (preset: TerrainWeights) => {
    onChange({ ...filters, terrain: preset });
  };

  const toggleFeature = (key: FeatureKey) => {
    const exists = filters.selectedFeatures.includes(key);
    const next = exists
      ? filters.selectedFeatures.filter((k) => k !== key)
      : [...filters.selectedFeatures, key];
    onChange({ ...filters, selectedFeatures: next });
  };

  return (
    <section className="glass-panel rounded-3xl p-4 sm:p-5 shadow-cockpit space-y-4">
      {/* Real-time search bar + Tune toggle */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => onChange({ ...filters, searchQuery: e.target.value })}
            placeholder="Search Creta, Tata, BMW, EV..."
            aria-label="Search cars or brands"
            className="w-full rounded-2xl bg-slate-900/80 border border-white/[0.08] py-2.5 pl-10 pr-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all"
          />
          {filters.searchQuery && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, searchQuery: '' })}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className={`flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold border transition-all active:scale-95 ${
            expanded
              ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
              : 'bg-white/[0.05] border-white/[0.08] text-slate-200'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{expanded ? 'Hide' : 'Tune'}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Expandable Tuning Cockpit */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="cockpit-body"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 pt-1">
              {/* 1. Dual-handle On-Road Budget Slider */}
              <BudgetDualSlider
                minLakhs={filters.minBudget}
                maxLakhs={filters.maxBudget}
                onChange={(minBudget, maxBudget) =>
                  onChange({ ...filters, minBudget, maxBudget })
                }
              />

              {/* 1B. Collapsible Old Car Exchange / Trade-In Deduction */}
              <div
                className={`rounded-2xl border transition-colors ${
                  totalExchangeLakhs > 0
                    ? 'bg-cyan-500/[0.07] border-cyan-500/35'
                    : 'bg-slate-900/65 border-white/[0.08]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExchangeOpen((v) => !v)}
                  aria-expanded={exchangeOpen}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left active:scale-[0.99] transition-transform"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${
                        totalExchangeLakhs > 0
                          ? 'bg-cyan-500 text-slate-950 shadow-glowCyan'
                          : 'bg-white/[0.08] text-cyan-300'
                      }`}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        Old Car Exchange / Trade-In
                      </p>
                      <p className="text-[10.5px] text-slate-400 truncate tabular-nums">
                        {totalExchangeLakhs > 0 ? (
                          <span className="text-cyan-300 font-medium">
                            {formatLakhs(filters.maxBudget, true)} Cash +{' '}
                            {formatLakhs(totalExchangeLakhs, true)} Trade-In ={' '}
                            {formatLakhs(totalMaxBudget, true)} Total
                          </span>
                        ) : (
                          'Deduct your old car value to unlock higher variants'
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {totalExchangeLakhs > 0 && (
                      <span className="rounded-full bg-cyan-500/20 border border-cyan-400/35 px-2 py-0.5 text-[10px] font-bold text-cyan-200 tabular-nums">
                        +{formatLakhs(totalExchangeLakhs, true)}
                      </span>
                    )}
                    <ChevronDown
                      className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                        exchangeOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {exchangeOpen && (
                    <motion.div
                      key="exchange-body"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="overflow-hidden"
                    >
                      <div className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-white/[0.06]">
                        {/* Slider + Number Input */}
                        <div className="flex items-center justify-between gap-3 pt-2">
                          <span className="text-[11.5px] font-medium text-slate-300">
                            Estimated Old Car Value
                          </span>
                          <div className="flex items-center gap-1.5 rounded-xl bg-slate-950/80 border border-white/10 px-2.5 py-1">
                            <span className="text-xs text-cyan-400 font-semibold">₹</span>
                            <input
                              type="number"
                              min={0}
                              max={15}
                              step={0.25}
                              value={filters.exchangeValueLakhs}
                              onChange={(e) => {
                                const v = Math.max(0, Math.min(15, Number(e.target.value) || 0));
                                onChange({ ...filters, exchangeValueLakhs: v });
                              }}
                              aria-label="Estimated old car value in Lakhs"
                              className="w-12 bg-transparent text-right font-display text-sm font-bold text-white tabular-nums focus:outline-none"
                            />
                            <span className="text-[11px] text-slate-400">L</span>
                          </div>
                        </div>

                        <div className="relative flex h-6 items-center">
                          <div className="h-1.5 w-full rounded-full bg-slate-800" />
                          <div
                            className="absolute h-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                            style={{ width: `${(filters.exchangeValueLakhs / 15) * 100}%` }}
                          />
                          <input
                            type="range"
                            min={0}
                            max={15}
                            step={0.25}
                            value={filters.exchangeValueLakhs}
                            onChange={(e) =>
                              onChange({
                                ...filters,
                                exchangeValueLakhs: Number(e.target.value),
                              })
                            }
                            aria-label="Old car exchange value slider"
                            className="cockpit-slider absolute inset-0 w-full z-20"
                          />
                        </div>

                        {/* Quick-select pills */}
                        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                          {EXCHANGE_PRESETS.map((p) => {
                            const active = filters.exchangeValueLakhs === p.value;
                            return (
                              <button
                                key={p.label}
                                type="button"
                                onClick={() =>
                                  onChange({ ...filters, exchangeValueLakhs: p.value })
                                }
                                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                                  active
                                    ? 'bg-cyan-500 text-slate-950 shadow-glowCyan'
                                    : 'bg-white/[0.05] text-slate-300 border border-white/[0.08] hover:bg-white/[0.1]'
                                }`}
                              >
                                {p.label}
                              </button>
                            );
                          })}
                        </div>

                        {/* Optional Dealer Exchange Bonus Toggle (+₹30,000) */}
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...filters,
                              includeExchangeBonus: !filters.includeExchangeBonus,
                            })
                          }
                          className={`w-full flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition-all active:scale-[0.99] ${
                            filters.includeExchangeBonus
                              ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                              : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:bg-white/[0.06]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 font-medium">
                            <Gift className="h-3.5 w-3.5 text-amber-400" />
                            Dealer Exchange Bonus (+₹30,000)
                          </span>
                          <span
                            className={`relative h-5 w-9 rounded-full transition-colors ${
                              filters.includeExchangeBonus ? 'bg-amber-500' : 'bg-slate-700'
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                                filters.includeExchangeBonus
                                  ? 'translate-x-4'
                                  : 'translate-x-0.5'
                              }`}
                            />
                          </span>
                        </button>

                        {/* Dynamic Purchasing Power Counter */}
                        <div className="rounded-xl bg-slate-950/75 border border-cyan-500/25 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                          <div className="text-slate-300">
                            <span className="font-semibold text-white">
                              {formatLakhs(filters.maxBudget, true)}
                            </span>{' '}
                            Cash +{' '}
                            <span className="font-semibold text-cyan-300">
                              <AnimatedNumber
                                value={totalExchangeLakhs}
                                formatter={(n) => `₹${n.toFixed(2).replace(/\.00$/, '')}L`}
                              />
                            </span>{' '}
                            Exchange =
                          </div>
                          <div className="font-display text-sm font-bold text-cyan-300">
                            <AnimatedNumber
                              value={totalMaxBudget}
                              formatter={(n) => `${formatLakhs(n)} Total Budget`}
                            />
                          </div>
                        </div>

                        {unlockedCount > 0 && (
                          <p className="text-[11px] font-medium text-emerald-300 flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              Exchange unlocked <strong>{unlockedCount}</strong> extra{' '}
                              {unlockedCount === 1 ? 'car' : 'cars'} above your cash budget!
                            </span>
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="h-px bg-white/[0.06]" />

              {/* 2. Monthly Running (km/month) */}
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Monthly Running
                  </span>
                  <span className="font-display text-sm font-semibold text-amber-400 tabular-nums">
                    {filters.monthlyKm >= 4000
                      ? '4,000+ km/mo'
                      : `${filters.monthlyKm.toLocaleString('en-IN')} km/mo`}
                  </span>
                </div>

                <div className="relative flex h-6 items-center">
                  <div className="h-1.5 w-full rounded-full bg-slate-800" />
                  <div
                    className="absolute h-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-amber-500"
                    style={{ width: `${((filters.monthlyKm - 100) / 3900) * 100}%` }}
                  />
                  <input
                    type="range"
                    min={100}
                    max={4000}
                    step={50}
                    value={filters.monthlyKm}
                    onChange={(e) =>
                      onChange({ ...filters, monthlyKm: Number(e.target.value) })
                    }
                    aria-label="Monthly running in km"
                    className="cockpit-slider amber-slider absolute inset-0 w-full z-20"
                  />
                </div>

                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {RUNNING_PRESETS.map((p) => {
                    const active = Math.abs(filters.monthlyKm - p.value) <= 50;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => onChange({ ...filters, monthlyKm: p.value })}
                        className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                          active
                            ? 'bg-amber-500 text-slate-950 shadow-glowAmber'
                            : 'bg-white/[0.05] text-slate-300 border border-white/[0.08] hover:bg-white/[0.1]'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>

                {/* Live Auto-Recommendation Insight */}
                <div className="flex items-start gap-2 rounded-2xl bg-cyan-500/[0.08] border border-cyan-500/20 px-3 py-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
                  <div className="text-[11.5px] leading-snug text-slate-300">
                    <span className="font-semibold text-cyan-300">{fuelRec.headline}: </span>
                    {fuelRec.reason}
                  </div>
                </div>
              </div>

              <div className="h-px bg-white/[0.06]" />

              {/* 3. Driving Terrain Mix (Weighted % Sliders) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Driving Terrain Mix
                  </span>
                  <div className="flex gap-1 overflow-x-auto no-scrollbar">
                    <button
                      type="button"
                      onClick={() =>
                        applyTerrainPreset({ city: 70, village: 10, highway: 10, expressway: 10 })
                      }
                      className="rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[10.5px] text-slate-300 hover:bg-white/[0.1]"
                    >
                      City
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyTerrainPreset({ city: 15, village: 60, highway: 20, expressway: 5 })
                      }
                      className="rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[10.5px] text-slate-300 hover:bg-white/[0.1]"
                    >
                      Bad Roads
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyTerrainPreset({ city: 20, village: 10, highway: 35, expressway: 35 })
                      }
                      className="rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[10.5px] text-slate-300 hover:bg-white/[0.1]"
                    >
                      Touring
                    </button>
                  </div>
                </div>

                {/* Stacked mix preview bar */}
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  {TERRAIN_META.map((t) => (
                    <div
                      key={t.key}
                      className={`${t.barClass} transition-all duration-300`}
                      style={{ width: `${pctOf(t.key)}%` }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TERRAIN_META.map((t) => {
                    const Icon = t.icon;
                    return (
                      <div
                        key={t.key}
                        className="rounded-2xl bg-slate-900/60 border border-white/[0.06] px-3 py-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <Icon className={`h-3.5 w-3.5 ${t.accent}`} />
                            <span className="text-xs font-semibold text-slate-200">
                              {t.label}
                            </span>
                          </div>
                          <span className={`text-xs font-bold tabular-nums ${t.accent}`}>
                            {pctOf(t.key)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={filters.terrain[t.key]}
                          onChange={(e) => {
                            const nextVal = Number(e.target.value);
                            const nextTerrain = { ...filters.terrain, [t.key]: nextVal };
                            const s =
                              nextTerrain.city +
                              nextTerrain.village +
                              nextTerrain.highway +
                              nextTerrain.expressway;
                            if (s > 0) {
                              onChange({ ...filters, terrain: nextTerrain });
                            }
                          }}
                          aria-label={`${t.label} weight`}
                          className="cockpit-slider w-full"
                        />
                        <p className="text-[10px] text-slate-500">{t.hint}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Always-accessible quick filter pills row */}
      <div className="space-y-2.5 pt-0.5">
        {/* Transmission + Seating */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(['all', 'auto', 'manual'] as TransmissionFilter[]).map((tx) => (
            <button
              key={tx}
              type="button"
              onClick={() => onChange({ ...filters, transmission: tx })}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-all active:scale-95 ${
                filters.transmission === tx
                  ? 'bg-slate-100 text-slate-950 border-white'
                  : 'bg-white/[0.04] text-slate-300 border-white/[0.08] hover:bg-white/[0.08]'
              }`}
            >
              {tx === 'all' ? 'Any Gearbox' : tx === 'auto' ? 'Automatic' : 'Manual'}
            </button>
          ))}

          <div className="w-px shrink-0 bg-white/[0.1] my-1" />

          {(['all', '5', '7'] as SeatingFilter[]).map((seat) => (
            <button
              key={seat}
              type="button"
              onClick={() => onChange({ ...filters, seating: seat })}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-all active:scale-95 ${
                filters.seating === seat
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-white/[0.04] text-slate-300 border-white/[0.08] hover:bg-white/[0.08]'
              }`}
            >
              {seat === 'all' ? 'Any Seats' : seat === '5' ? '5-Seater' : '6/7+ Seater'}
            </button>
          ))}
        </div>

        {/* Fuel Pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {FUEL_PILLS.map((fp) => {
            const active = filters.fuel === fp.id;
            return (
              <button
                key={fp.id}
                type="button"
                onClick={() => onChange({ ...filters, fuel: fp.id })}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-all active:scale-95 ${
                  active
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-glowCyan'
                    : 'bg-white/[0.04] text-slate-300 border-white/[0.08] hover:bg-white/[0.08]'
                }`}
              >
                {fp.id === 'auto' ? `⚡ ${fp.label}` : fp.label}
              </button>
            );
          })}
        </div>

        {/* Must-Have Features & Tech Multi-Select Pill Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              Must-Have Features &amp; Tech
              {filters.selectedFeatures.length > 0 && (
                <span className="ml-1.5 rounded-full bg-cyan-500/20 px-1.5 py-[1px] text-[10px] text-cyan-300 tabular-nums">
                  {filters.selectedFeatures.length} active
                </span>
              )}
            </span>
            {filters.selectedFeatures.length > 0 && (
              <button
                type="button"
                onClick={() => onChange({ ...filters, selectedFeatures: [] })}
                className="text-[10.5px] font-medium text-amber-400 hover:text-amber-300 active:scale-95"
              >
                Clear tech
              </button>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {FEATURE_FILTERS.map((feat) => {
              const Icon = feat.icon;
              const active = filters.selectedFeatures.includes(feat.key);
              return (
                <motion.button
                  key={feat.key}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  onClick={() => toggleFeature(feat.key)}
                  title={feat.hint}
                  aria-pressed={active}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-gradient-to-r from-cyan-500 to-sky-400 text-slate-950 border-cyan-300 shadow-glowCyan'
                      : 'bg-white/[0.04] text-slate-200 border-white/[0.09] hover:bg-white/[0.09] hover:border-cyan-500/35'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-slate-950' : 'text-cyan-400'}`} />
                  <span>{feat.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Body Type Pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => onChange({ ...filters, bodyType: 'all' })}
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium border transition-all active:scale-95 ${
              filters.bodyType === 'all'
                ? 'bg-white/15 text-white border-white/30'
                : 'bg-transparent text-slate-400 border-white/[0.08] hover:text-slate-200'
            }`}
          >
            All Bodies
          </button>
          {ALL_BODY_TYPES.map((bt) => (
            <button
              key={bt}
              type="button"
              onClick={() => onChange({ ...filters, bodyType: bt })}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium border transition-all active:scale-95 ${
                filters.bodyType === bt
                  ? 'bg-white/15 text-white border-white/30'
                  : 'bg-transparent text-slate-400 border-white/[0.08] hover:text-slate-200'
              }`}
            >
              {bt}
            </button>
          ))}
        </div>
      </div>

      {/* Live Match Summary Bar + Reset All Pill */}
      <div className="flex items-center justify-between pt-1 text-xs text-slate-400 gap-2">
        <span>
          Showing{' '}
          <strong className="font-semibold text-white tabular-nums">{matchCount}</strong> of{' '}
          <span className="tabular-nums">{totalCount}</span> Indian cars
          {unlockedCount > 0 && (
            <span className="ml-1.5 text-emerald-400 font-medium tabular-nums">
              ({unlockedCount} unlocked)
            </span>
          )}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/25 active:scale-95 transition-all"
          >
            <RotateCcw className="h-3 w-3" />
            Reset All
          </button>
        )}
      </div>
    </section>
  );
}
