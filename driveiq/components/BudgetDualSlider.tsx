'use client';

import React from 'react';
import { formatLakhs, lakhsToSlider, sliderToLakhs } from '@/lib/format';

interface BudgetDualSliderProps {
  minLakhs: number;
  maxLakhs: number;
  onChange: (min: number, max: number) => void;
}

const BUDGET_PRESETS: Array<{ label: string; min: number; max: number }> = [
  { label: 'Under ₹8L', min: 4, max: 8 },
  { label: '₹10L', min: 4, max: 10 },
  { label: '₹12L', min: 4, max: 12 },
  { label: '₹15L', min: 4, max: 15 },
  { label: '₹20L', min: 4, max: 20 },
  { label: '₹30L', min: 4, max: 30 },
  { label: '₹50L+', min: 50, max: 300 },
];

export function BudgetDualSlider({ minLakhs, maxLakhs, onChange }: BudgetDualSliderProps) {
  const minPos = lakhsToSlider(minLakhs);
  const maxPos = lakhsToSlider(maxLakhs);

  const handleMin = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextPos = Math.min(Number(e.target.value), maxPos - 2);
    onChange(sliderToLakhs(nextPos), maxLakhs);
  };

  const handleMax = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextPos = Math.max(Number(e.target.value), minPos + 2);
    onChange(minLakhs, sliderToLakhs(nextPos));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          On-Road Budget (Delhi)
        </span>
        <span className="font-display text-sm font-semibold text-cyan-400 tabular-nums">
          {formatLakhs(minLakhs, true)} – {formatLakhs(maxLakhs, true)}
        </span>
      </div>

      {/* Dual-handle non-linear range track */}
      <div className="relative flex h-7 items-center">
        <div className="h-1.5 w-full rounded-full bg-slate-800" />
        <div
          className="absolute h-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-amber-400"
          style={{
            left: `${minPos}%`,
            width: `${Math.max(2, maxPos - minPos)}%`,
          }}
        />
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={minPos}
          onChange={handleMin}
          aria-label="Minimum on-road budget"
          className="cockpit-slider dual-handle absolute inset-0 w-full z-20"
        />
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={maxPos}
          onChange={handleMax}
          aria-label="Maximum on-road budget"
          className="cockpit-slider dual-handle amber-slider absolute inset-0 w-full z-30"
        />
      </div>

      <div className="relative h-3.5 text-[10px] text-slate-500 tabular-nums -mt-1.5">
        {[
          { label: '₹4L', pct: 0, align: 'translate-x-0' },
          { label: '₹10L', pct: lakhsToSlider(10), align: '-translate-x-1/2' },
          { label: '₹20L', pct: lakhsToSlider(20), align: '-translate-x-1/2' },
          { label: '₹40L', pct: lakhsToSlider(40), align: '-translate-x-1/2' },
          { label: '₹1Cr', pct: lakhsToSlider(100), align: '-translate-x-1/2' },
          { label: '₹3Cr', pct: 100, align: '-translate-x-full' },
        ].map((tick) => (
          <span
            key={tick.label}
            className={`absolute top-0 ${tick.align}`}
            style={{ left: `${tick.pct}%` }}
          >
            {tick.label}
          </span>
        ))}
      </div>

      {/* Quick-select budget pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5 pt-0.5">
        {BUDGET_PRESETS.map((preset) => {
          const active = minLakhs === preset.min && maxLakhs === preset.max;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(preset.min, preset.max)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                active
                  ? 'bg-cyan-500 text-slate-950 shadow-glowCyan'
                  : 'bg-white/[0.05] text-slate-300 border border-white/[0.08] hover:bg-white/[0.1]'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onChange(4, 300)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
            minLakhs === 4 && maxLakhs === 300
              ? 'bg-amber-500 text-slate-950 shadow-glowAmber'
              : 'bg-white/[0.05] text-slate-300 border border-white/[0.08] hover:bg-white/[0.1]'
          }`}
        >
          All Budgets
        </button>
      </div>
    </div>
  );
}
