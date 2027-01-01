'use client';

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gauge, Sparkles, ArrowUpDown, Car } from 'lucide-react';
import { INDIAN_CARS, TOTAL_CARS_COUNT } from '@/data/indianCars';
import { carMatchesAllFeatures } from '@/lib/features';
import {
  DEFAULT_DELHI_FUEL_RATES,
  isAutomatic,
  scoreCar,
  type FuelRates,
  type ScoredCar,
} from '@/lib/scoring';
import { formatLakhs } from '@/lib/format';
import { ControlCockpit, type FilterState } from '@/components/ControlCockpit';
import { CarCard } from '@/components/CarCard';
import { CarDetailSheet } from '@/components/CarDetailSheet';
import { FuelCalcView } from '@/components/FuelCalcView';
import { CompareView } from '@/components/CompareView';
import { BottomNav, type NavTab } from '@/components/BottomNav';

const BATCH_SIZE = 20;

const INITIAL_FILTERS: FilterState = {
  minBudget: 4,
  maxBudget: 30,
  exchangeValueLakhs: 0,
  includeExchangeBonus: false,
  monthlyKm: 1000,
  terrain: {
    city: 40,
    village: 20,
    highway: 25,
    expressway: 15,
  },
  searchQuery: '',
  transmission: 'all',
  fuel: 'auto',
  bodyType: 'all',
  seating: 'all',
  selectedFeatures: [],
};

type SortKey = 'match' | 'price-asc' | 'price-desc' | 'fuel-asc' | 'gc-desc';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<NavTab>('best');
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [fuelRates, setFuelRates] = useState<FuelRates>(DEFAULT_DELHI_FUEL_RATES);
  const [sortKey, setSortKey] = useState<SortKey>('match');
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [selectedCar, setSelectedCar] = useState<ScoredCar | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([
    'hyundai-creta',
    'tata-motors-nexon',
  ]);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const totalExchangeLakhs =
    filters.exchangeValueLakhs + (filters.includeExchangeBonus ? 0.3 : 0);
  const totalMaxBudget = filters.maxBudget + totalExchangeLakhs;

  // Score every Indian car dynamically on input change
  const allScored = useMemo(
    () =>
      INDIAN_CARS.map((car) =>
        scoreCar(car, filters.terrain, filters.monthlyKm, filters.fuel, fuelRates)
      ),
    [filters.terrain, filters.monthlyKm, filters.fuel, fuelRates]
  );

  // Shared predicate for non-budget filters
  const matchesSharedFilters = useCallback(
    (car: ScoredCar['car']) => {
      const q = filters.searchQuery.trim().toLowerCase();
      if (q) {
        const hay = `${car.brand} ${car.model} ${car.bodyType} ${car.recommendedVariant} ${car.fuelTypes.join(' ')} ${car.audioSystem} ${car.keyHighlights.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.transmission === 'auto' && !isAutomatic(car)) return false;
      if (filters.transmission === 'manual' && !car.transmissions.includes('MT')) return false;
      if (filters.fuel !== 'auto' && !car.fuelTypes.includes(filters.fuel)) return false;
      if (filters.bodyType !== 'all' && car.bodyType !== filters.bodyType) return false;
      if (filters.seating === '5' && car.seatingCapacity > 5) return false;
      if (filters.seating === '7' && car.seatingCapacity < 6) return false;
      if (!carMatchesAllFeatures(car, filters.selectedFeatures)) return false;
      return true;
    },
    [filters]
  );

  // Filter & sort for Best Match / All Cars
  const filteredCars = useMemo(() => {
    const list = allScored.filter(({ car }) => {
      if (activeTab === 'best') {
        if (car.onRoadPriceDelhiLakhs < filters.minBudget) return false;
        if (car.onRoadPriceDelhiLakhs > totalMaxBudget) return false;
      }
      return matchesSharedFilters(car);
    });

    const sorted = [...list];
    if (sortKey === 'match') {
      sorted.sort((a, b) => b.matchScore - a.matchScore || a.bestFuel.monthlyCost - b.bestFuel.monthlyCost);
    } else if (sortKey === 'price-asc') {
      sorted.sort((a, b) => a.car.onRoadPriceDelhiLakhs - b.car.onRoadPriceDelhiLakhs);
    } else if (sortKey === 'price-desc') {
      sorted.sort((a, b) => b.car.onRoadPriceDelhiLakhs - a.car.onRoadPriceDelhiLakhs);
    } else if (sortKey === 'fuel-asc') {
      sorted.sort((a, b) => a.bestFuel.monthlyCost - b.bestFuel.monthlyCost);
    } else if (sortKey === 'gc-desc') {
      sorted.sort((a, b) => b.car.groundClearanceMm - a.car.groundClearanceMm);
    }
    return sorted;
  }, [allScored, filters.minBudget, totalMaxBudget, activeTab, sortKey, matchesSharedFilters]);

  // Keep Best Match badge & unlocked count accurate across ALL tabs
  const { bestMatchCount, unlockedCount } = useMemo(() => {
    let matches = 0;
    let unlocked = 0;
    for (const { car } of allScored) {
      if (car.onRoadPriceDelhiLakhs < filters.minBudget) continue;
      if (car.onRoadPriceDelhiLakhs > totalMaxBudget) continue;
      if (!matchesSharedFilters(car)) continue;
      matches++;
      if (totalExchangeLakhs > 0 && car.onRoadPriceDelhiLakhs > filters.maxBudget) {
        unlocked++;
      }
    }
    return { bestMatchCount: matches, unlockedCount: unlocked };
  }, [allScored, filters.minBudget, filters.maxBudget, totalMaxBudget, totalExchangeLakhs, matchesSharedFilters]);

  // Reset pagination when filters/tab/sort change
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [filters, activeTab, sortKey]);

  // Infinite scroll batch loader (20 cards per batch for silky 60fps mobile scroll)
  useEffect(() => {
    if (activeTab !== 'best' && activeTab !== 'all') return;
    if (visibleCount >= filteredCars.length) return;
    const node = sentinelRef.current;
    if (!node) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredCars.length));
        }
      },
      { rootMargin: '420px 0px' }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [activeTab, visibleCount, filteredCars.length]);

  const handleToggleCompare = useCallback((carId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(carId)) return prev.filter((id) => id !== carId);
      if (prev.length >= 3) return prev;
      return [...prev, carId];
    });
  }, []);

  const handleReset = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setSortKey('match');
  }, []);

  const visibleCars = filteredCars.slice(0, visibleCount);
  const topMatch = filteredCars[0];

  // Keep open detail sheet synced with live fuel/terrain calculations
  const syncedSelected = useMemo(() => {
    if (!selectedCar) return null;
    return allScored.find((s) => s.car.id === selectedCar.car.id) ?? selectedCar;
  }, [selectedCar, allScored]);

  return (
    <div className="min-h-dvh pb-28">
      {/* Top Cockpit Header */}
      <header className="sticky top-0 z-40 glass-panel-strong border-x-0 border-t-0">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-cyan-600 text-slate-950 shadow-glowCyan">
              <Gauge className="h-5 w-5" strokeWidth={2.4} />
            </div>
            <div>
              <h1 className="font-display text-base font-bold leading-none text-white tracking-tight">
                India Car <span className="text-cyan-400">Advisor</span>
              </h1>
              <p className="text-[10.5px] text-slate-400 mt-0.5 tabular-nums">
                {TOTAL_CARS_COUNT} cars · ₹4L–₹3 Cr · Live 5-Yr TCO
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {topMatch && (activeTab === 'best' || activeTab === 'all') && (
              <button
                type="button"
                onClick={() => setSelectedCar(topMatch)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                Top: <strong className="text-white">{topMatch.car.model}</strong> ({topMatch.matchScore}%)
              </button>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] border border-white/[0.08] px-2.5 py-1 text-[11px] font-medium text-amber-300 tabular-nums">
              {totalExchangeLakhs > 0 ? (
                <>
                  Total <strong className="text-cyan-300">{formatLakhs(totalMaxBudget, true)}</strong>
                </>
              ) : (
                <>
                  {formatLakhs(filters.minBudget, true)}–{formatLakhs(filters.maxBudget, true)}
                </>
              )}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-3.5 sm:px-5 pt-4 space-y-4">
        <AnimatePresence mode="wait">
          {(activeTab === 'best' || activeTab === 'all') && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="space-y-4"
            >
              {/* Control Cockpit */}
              <ControlCockpit
                filters={filters}
                onChange={setFilters}
                onReset={handleReset}
                matchCount={filteredCars.length}
                totalCount={TOTAL_CARS_COUNT}
                unlockedCount={unlockedCount}
                mode={activeTab}
              />

              {/* Sort Bar */}
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <ArrowUpDown className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="font-medium text-slate-300">
                    {activeTab === 'best' ? 'Ranked for your driving mix' : 'Complete Indian Catalog'}
                  </span>
                </div>

                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value as SortKey)}
                  aria-label="Sort cars"
                  className="rounded-xl bg-slate-900/90 border border-white/10 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/60"
                >
                  <option value="match">Best Match %</option>
                  <option value="price-asc">Price: Low → High</option>
                  <option value="price-desc">Price: High → Low</option>
                  <option value="fuel-asc">Lowest Fuel Cost</option>
                  <option value="gc-desc">Highest Ground Clear.</option>
                </select>
              </div>

              {/* Car Grid */}
              {visibleCars.length === 0 ? (
                <div className="glass-panel rounded-3xl p-8 text-center space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
                    <Car className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-base font-bold text-white">
                    No cars match those exact filters
                  </h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    Try widening your budget, adding Old Car Exchange value, or clearing a tech pill.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-full bg-cyan-500 px-5 py-2 text-xs font-bold text-slate-950 shadow-glowCyan active:scale-95"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                    {visibleCars.map((scored, idx) => (
                      <CarCard
                        key={scored.car.id}
                        scored={scored}
                        rank={sortKey === 'match' && activeTab === 'best' ? idx + 1 : undefined}
                        isCompared={compareIds.includes(scored.car.id)}
                        canAddCompare={compareIds.length < 3}
                        totalExchangeLakhs={totalExchangeLakhs}
                        isUnlockedByExchange={
                          totalExchangeLakhs > 0 &&
                          scored.car.onRoadPriceDelhiLakhs > filters.maxBudget &&
                          scored.car.onRoadPriceDelhiLakhs <= totalMaxBudget
                        }
                        selectedFeatures={filters.selectedFeatures}
                        onSelect={setSelectedCar}
                        onToggleCompare={handleToggleCompare}
                        priorityImage={idx < 4}
                      />
                    ))}
                  </div>

                  {/* Infinite Scroll Sentinel */}
                  <div ref={sentinelRef} className="py-5 text-center">
                    {visibleCount < filteredCars.length ? (
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredCars.length))
                        }
                        className="rounded-full glass-panel px-5 py-2 text-xs font-semibold text-cyan-300 hover:bg-white/[0.08] active:scale-95 tabular-nums"
                      >
                        Showing {visibleCount} of {filteredCars.length} · Load next 20
                      </button>
                    ) : (
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        You&apos;ve reached the end — all {filteredCars.length} matching cars shown.
                      </p>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          )}

          {activeTab === 'fuel' && (
            <motion.div
              key="fuel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            >
              <FuelCalcView
                monthlyKm={filters.monthlyKm}
                onMonthlyKmChange={(monthlyKm) => setFilters((f) => ({ ...f, monthlyKm }))}
                fuelRates={fuelRates}
                onFuelRatesChange={setFuelRates}
              />
            </motion.div>
          )}

          {activeTab === 'compare' && (
            <motion.div
              key="compare"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            >
              <CompareView
                allScored={allScored}
                compareIds={compareIds}
                monthlyKm={filters.monthlyKm}
                onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
                onAdd={(id) =>
                  setCompareIds((prev) => (prev.length >= 3 || prev.includes(id) ? prev : [...prev, id]))
                }
                onInspect={setSelectedCar}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Sheet Car Detail Drawer */}
      <CarDetailSheet
        scored={syncedSelected}
        monthlyKm={filters.monthlyKm}
        totalExchangeLakhs={totalExchangeLakhs}
        maxCashBudget={filters.maxBudget}
        isCompared={syncedSelected ? compareIds.includes(syncedSelected.car.id) : false}
        canAddCompare={compareIds.length < 3}
        onClose={() => setSelectedCar(null)}
        onToggleCompare={handleToggleCompare}
      />

      {/* Thumb-friendly Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        onSelect={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        matchCount={bestMatchCount}
        totalCount={TOTAL_CARS_COUNT}
        compareCount={compareIds.length}
      />
    </div>
  );
}
