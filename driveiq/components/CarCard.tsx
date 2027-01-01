'use client';

import React, { memo } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Mountain,
  Fuel,
  Plus,
  Check,
  Users,
  Zap,
  Sparkles,
} from 'lucide-react';
import type { FeatureKey } from '@/data/indianCars';
import type { ScoredCar } from '@/lib/scoring';
import { getCarHighlightBadges } from '@/lib/features';
import { formatINR, formatLakhs } from '@/lib/format';
import { CarImage } from './CarImage';
import { AnimatedNumber } from './AnimatedNumber';

interface CarCardProps {
  scored: ScoredCar;
  rank?: number;
  isCompared: boolean;
  canAddCompare: boolean;
  totalExchangeLakhs: number;
  isUnlockedByExchange: boolean;
  selectedFeatures: FeatureKey[];
  onSelect: (scored: ScoredCar) => void;
  onToggleCompare: (carId: string) => void;
  priorityImage?: boolean;
}

export const CarCard = memo(function CarCard({
  scored,
  rank,
  isCompared,
  canAddCompare,
  totalExchangeLakhs,
  isUnlockedByExchange,
  selectedFeatures,
  onSelect,
  onToggleCompare,
  priorityImage = false,
}: CarCardProps) {
  const { car, matchScore, bestFuel, recommendedReason } = scored;
  const hasExchange = totalExchangeLakhs > 0;
  const netPayableLakhs = Math.max(0, car.onRoadPriceDelhiLakhs - totalExchangeLakhs);
  const featureBadges = getCarHighlightBadges(car, selectedFeatures);

  const matchColor =
    matchScore >= 85
      ? 'text-cyan-300 border-cyan-400/40 bg-cyan-950/75'
      : matchScore >= 72
      ? 'text-amber-300 border-amber-400/35 bg-amber-950/75'
      : 'text-slate-200 border-white/20 bg-slate-900/80';

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onSelect(scored)}
      className={`group relative flex flex-col overflow-hidden rounded-3xl glass-panel cursor-pointer transition-colors hover:border-cyan-500/35 hover:bg-slate-900/80 will-change-transform ${
        isUnlockedByExchange ? 'border-emerald-400/40 shadow-[0_0_24px_rgba(16,185,129,0.12)]' : ''
      }`}
    >
      {/* Hero photo with smart blur-up + silhouette fallback */}
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <CarImage
          src={car.imageUrl}
          alt={`${car.brand} ${car.model} exterior`}
          bodyType={car.bodyType}
          accentColor={car.accentColor}
          priority={priorityImage}
          className="h-full w-full group-hover:scale-[1.03] transition-transform duration-500 ease-out"
        />

        {/* Top-left rank, body & exchange unlock badges */}
        <div className="absolute left-3 top-3 right-24 flex flex-wrap items-center gap-1.5">
          {rank !== undefined && rank <= 3 && (
            <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-950 shadow-glowAmber">
              #{rank} Pick
            </span>
          )}
          <span className="rounded-full bg-slate-950/75 backdrop-blur-md border border-white/10 px-2.5 py-0.5 text-[10.5px] font-medium text-slate-200">
            {car.bodyType}
          </span>
          {isUnlockedByExchange && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/90 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-slate-950 shadow-lg">
              <Sparkles className="h-2.5 w-2.5" />
              Unlocked via Exchange
            </span>
          )}
        </div>

        {/* Top-right Match % badge */}
        <div
          className={`absolute right-3 top-3 flex items-center gap-1 rounded-full border backdrop-blur-md px-2.5 py-1 shadow-lg ${matchColor}`}
        >
          <span className="text-[10px] uppercase tracking-wide opacity-80">Match</span>
          <span className="font-display text-xs font-bold">
            <AnimatedNumber value={matchScore} formatter={(n) => `${Math.round(n)}%`} />
          </span>
        </div>

        {/* Bottom overlay: Brand, Model & Compare button */}
        <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-cyan-400/90 truncate">
              {car.brand}
            </p>
            <h3 className="font-display text-lg font-bold leading-tight text-white truncate">
              {car.model}
            </h3>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(car.id);
            }}
            disabled={!isCompared && !canAddCompare}
            aria-label={isCompared ? `Remove ${car.model} from compare` : `Compare ${car.model}`}
            className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-md border transition-all active:scale-90 ${
              isCompared
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-glowAmber'
                : canAddCompare
                ? 'bg-slate-950/75 text-slate-200 border-white/15 hover:border-cyan-400/60 hover:text-cyan-300'
                : 'bg-slate-950/50 text-slate-500 border-white/5 cursor-not-allowed'
            }`}
          >
            {isCompared ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            <span>{isCompared ? 'Added' : 'Compare'}</span>
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
        {/* Price & Monthly Fuel Row */}
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10.5px] text-slate-400 truncate max-w-[170px]">
              {car.recommendedVariant}
            </p>
            {hasExchange ? (
              <>
                <p className="text-[10.5px] text-slate-400 tabular-nums leading-snug">
                  On-Road:{' '}
                  <span className="line-through text-slate-500">
                    {formatLakhs(car.onRoadPriceDelhiLakhs)}
                  </span>
                </p>
                <p className="font-display text-lg font-bold text-cyan-300 leading-tight">
                  <AnimatedNumber
                    value={netPayableLakhs}
                    formatter={(n) => `${formatLakhs(n)} Net`}
                  />
                </p>
              </>
            ) : (
              <>
                <p className="font-display text-lg font-bold text-white leading-tight">
                  <AnimatedNumber
                    value={car.onRoadPriceDelhiLakhs}
                    formatter={(n) => formatLakhs(n)}
                  />
                </p>
                <p className="text-[10px] text-slate-500 tabular-nums">
                  Range {formatLakhs(car.priceRangeLakhs[0], true)}–{formatLakhs(car.priceRangeLakhs[1], true)}
                </p>
              </>
            )}
          </div>

          <div className="text-right shrink-0">
            <p className="inline-flex items-center justify-end gap-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
              {bestFuel.fuel === 'EV' ? (
                <Zap className="h-3 w-3 text-cyan-400" />
              ) : (
                <Fuel className="h-3 w-3 text-amber-400" />
              )}
              {bestFuel.fuel} Cost
            </p>
            <p className="font-display text-base font-bold text-cyan-300 leading-tight">
              <AnimatedNumber
                value={bestFuel.monthlyCost}
                formatter={(n) => `${formatINR(n)}/mo`}
              />
            </p>
            <p className="text-[10px] text-slate-500 tabular-nums">
              ₹{bestFuel.costPerKm.toFixed(1)}/km · {bestFuel.efficiencyLabel}
            </p>
          </div>
        </div>

        {/* Terrain Reason */}
        <p className="rounded-xl bg-white/[0.04] border border-white/[0.05] px-2.5 py-1.5 text-[11.5px] text-slate-300 leading-snug">
          {recommendedReason}
        </p>

        {/* Matching Feature & Tech Badges */}
        {featureBadges.length > 0 && (
          <div className="flex flex-wrap items-center gap-1">
            {featureBadges.map((b) => (
              <span
                key={b}
                className="rounded-full bg-cyan-500/12 border border-cyan-400/25 px-2 py-0.5 text-[10px] font-semibold text-cyan-200"
              >
                {b}
              </span>
            ))}
          </div>
        )}

        {/* Micro-spec pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/80 px-2 py-0.5 text-[10.5px] text-slate-200 tabular-nums">
            <ShieldCheck
              className={`h-3 w-3 ${
                car.safetyRatingStars >= 5
                  ? 'text-emerald-400'
                  : car.safetyRatingStars >= 4
                  ? 'text-cyan-400'
                  : 'text-amber-400'
              }`}
            />
            {car.safetyRatingStars}★
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/80 px-2 py-0.5 text-[10.5px] text-slate-200 tabular-nums">
            <Mountain className="h-3 w-3 text-amber-400" />
            {car.groundClearanceMm}mm
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/80 px-2 py-0.5 text-[10.5px] text-slate-200 tabular-nums">
            <Users className="h-3 w-3 text-slate-400" />
            {car.seatingCapacity}
          </span>

          <span className="rounded-full bg-slate-800/80 px-2 py-0.5 text-[10.5px] text-slate-300 truncate max-w-[120px]">
            {car.transmissions.includes('Single-Speed EV')
              ? 'EV Auto'
              : car.transmissions.includes('DCT')
              ? 'DCT / Auto'
              : car.transmissions.includes('CVT')
              ? 'CVT Auto'
              : car.transmissions.includes('Torque Converter')
              ? 'TC Auto'
              : car.transmissions.includes('AMT')
              ? 'AMT'
              : 'Manual'}
          </span>
        </div>
      </div>
    </motion.article>
  );
});
