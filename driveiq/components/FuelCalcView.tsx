'use client';

import React, { useMemo } from 'react';
import { Fuel, Zap, Sparkles, RotateCcw, TrendingDown } from 'lucide-react';
import {
  computeFuelBreakEven,
  DEFAULT_DELHI_FUEL_RATES,
  type FuelRates,
} from '@/lib/scoring';
import { formatCompactINR, formatINR } from '@/lib/format';
import { AnimatedNumber } from './AnimatedNumber';

interface FuelCalcViewProps {
  monthlyKm: number;
  onMonthlyKmChange: (km: number) => void;
  fuelRates: FuelRates;
  onFuelRatesChange: (rates: FuelRates) => void;
}

export function FuelCalcView({
  monthlyKm,
  onMonthlyKmChange,
  fuelRates,
  onFuelRatesChange,
}: FuelCalcViewProps) {
  const rows = useMemo(
    () => computeFuelBreakEven(monthlyKm, fuelRates),
    [monthlyKm, fuelRates]
  );

  const cheapest5Yr = useMemo(
    () => [...rows].sort((a, b) => a.fiveYearTotalVsBase - b.fiveYearTotalVsBase)[0],
    [rows]
  );
  const petrolRow = rows[0];
  const max5YrTotal = Math.max(...rows.map((r) => r.fiveYearTotalVsBase), 1);

  // Build SVG 5-year cumulative TCO lines (Month 0 → Month 60)
  const chartW = 340;
  const chartH = 185;
  const padL = 38;
  const padR = 12;
  const padT = 14;
  const padB = 26;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const yMax = Math.max(
    ...rows.map((r) => r.upfrontPremiumLakhs * 100000 + r.monthlyFuel * 60),
    300000
  );

  const xOf = (month: number) => padL + (month / 60) * plotW;
  const yOf = (val: number) => padT + plotH - (val / yMax) * plotH;

  return (
    <div className="space-y-4">
      {/* Header & Recommendation */}
      <section className="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
              5-Year TCO Break-Even Lab
            </p>
            <h2 className="font-display text-xl font-bold text-white leading-tight mt-0.5">
              Which Fuel Saves Most?
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onFuelRatesChange(DEFAULT_DELHI_FUEL_RATES)}
            className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] border border-white/[0.08] px-3 py-1.5 text-[11px] text-slate-300 hover:bg-white/[0.1] active:scale-95"
          >
            <RotateCcw className="h-3 w-3" />
            Delhi Rates
          </button>
        </div>

        {/* Interactive Monthly Running Slider */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-slate-300">Monthly Running</span>
            <span className="font-display text-lg font-bold text-amber-400 tabular-nums">
              <AnimatedNumber
                value={monthlyKm}
                formatter={(n) => `${Math.round(n).toLocaleString('en-IN')} km/mo`}
              />
            </span>
          </div>
          <div className="relative flex h-6 items-center">
            <div className="h-1.5 w-full rounded-full bg-slate-800" />
            <div
              className="absolute h-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-amber-500"
              style={{ width: `${((monthlyKm - 100) / 3900) * 100}%` }}
            />
            <input
              type="range"
              min={100}
              max={4000}
              step={50}
              value={monthlyKm}
              onChange={(e) => onMonthlyKmChange(Number(e.target.value))}
              aria-label="Calculator monthly running in km"
              className="cockpit-slider amber-slider absolute inset-0 w-full z-20"
            />
          </div>
          <p className="text-[11px] text-slate-400 tabular-nums">
            5-Year Distance:{' '}
            <span className="text-slate-200 font-semibold">
              {(monthlyKm * 60).toLocaleString('en-IN')} km
            </span>
          </p>
        </div>

        {/* Winner Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-cyan-500/15 via-cyan-500/5 to-amber-500/10 border border-cyan-500/30 p-3.5 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-cyan-300">
              5-Yr TCO Winner: {cheapest5Yr.label} (₹{cheapest5Yr.costPerKm.toFixed(2)}/km)
            </p>
            <p className="text-[11.5px] text-slate-300 leading-snug mt-0.5">
              {cheapest5Yr.fuel === 'Petrol' ? (
                <>
                  At {monthlyKm.toLocaleString('en-IN')} km/mo, Petrol&apos;s lower upfront cost beats every alternative over 60 months.
                </>
              ) : (
                <>
                  Saves{' '}
                  <strong className="text-white tabular-nums">
                    {formatCompactINR(
                      Math.max(0, petrolRow.fiveYearTotalVsBase - cheapest5Yr.fiveYearTotalVsBase)
                    )}
                  </strong>{' '}
                  vs Petrol (incl. +₹{cheapest5Yr.upfrontPremiumLakhs.toFixed(1)}L upfront premium) over 60 months.
                  {cheapest5Yr.breakEvenMonthsVsPetrol !== null && (
                    <> Breaks even in <strong className="text-amber-300">{cheapest5Yr.breakEvenMonthsVsPetrol} mo</strong>.</>
                  )}
                </>
              )}
            </p>
          </div>
        </div>

        {/* Editable Delhi Fuel Rates */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              { key: 'petrol', label: 'Petrol (₹/L)', step: 0.5 },
              { key: 'diesel', label: 'Diesel (₹/L)', step: 0.5 },
              { key: 'cng', label: 'CNG (₹/kg)', step: 1 },
              { key: 'evUnit', label: 'EV Home (₹/kWh)', step: 0.5 },
            ] as const
          ).map((f) => (
            <label
              key={f.key}
              className="rounded-2xl bg-slate-900/70 border border-white/[0.06] px-3 py-2 flex flex-col gap-1"
            >
              <span className="text-[10px] text-slate-400">{f.label}</span>
              <input
                type="number"
                step={f.step}
                min={1}
                value={fuelRates[f.key]}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 0);
                  onFuelRatesChange({ ...fuelRates, [f.key]: val });
                }}
                className="bg-transparent font-display text-sm font-bold text-white focus:outline-none tabular-nums w-full"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Interactive 5-Year Cumulative TCO Break-Even Chart */}
      <section className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-cyan-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              5-Year Cumulative Cost Curve (Upfront Δ + Fuel)
            </h3>
          </div>
        </div>

        <div className="w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full h-auto"
            role="img"
            aria-label="5-year cumulative fuel and premium cost comparison chart"
          >
            {/* Horizontal Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = padT + plotH * (1 - t);
              const labelVal = (yMax * t) / 100000;
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={y}
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 5}
                    y={y + 3}
                    textAnchor="end"
                    fontSize="8.5"
                    fill="#64748B"
                  >
                    ₹{labelVal.toFixed(labelVal >= 10 ? 0 : 1)}L
                  </text>
                </g>
              );
            })}

            {/* X-Axis year labels */}
            {[0, 12, 24, 36, 48, 60].map((m) => (
              <text
                key={m}
                x={xOf(m)}
                y={chartH - 7}
                textAnchor="middle"
                fontSize="8.5"
                fill="#64748B"
              >
                {m === 0 ? 'Start' : `Yr ${m / 12}`}
              </text>
            ))}

            {/* Fuel Lines */}
            {rows.map((row) => {
              const y0 = yOf(row.upfrontPremiumLakhs * 100000);
              const y60 = yOf(row.upfrontPremiumLakhs * 100000 + row.monthlyFuel * 60);
              const isWinner = row.fuel === cheapest5Yr.fuel;
              return (
                <g key={row.fuel}>
                  <line
                    x1={xOf(0)}
                    y1={y0}
                    x2={xOf(60)}
                    y2={y60}
                    stroke={row.color}
                    strokeWidth={isWinner ? 3 : 2}
                    strokeOpacity={isWinner ? 1 : 0.72}
                    strokeLinecap="round"
                  />
                  <circle cx={xOf(0)} cy={y0} r={isWinner ? 3.5 : 2.5} fill={row.color} />
                  <circle cx={xOf(60)} cy={y60} r={isWinner ? 4 : 3} fill={row.color} />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 justify-center">
          {rows.map((r) => (
            <div key={r.fuel} className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: r.color }} />
              <span>{r.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Side-by-side Breakdown Cards */}
      <section className="space-y-2.5">
        {rows.map((row) => {
          const isWinner = row.fuel === cheapest5Yr.fuel;
          const pctBar = (row.fiveYearTotalVsBase / max5YrTotal) * 100;
          return (
            <div
              key={row.fuel}
              className={`glass-panel rounded-3xl p-4 space-y-2.5 ${
                isWinner ? 'border-cyan-400/45 shadow-glowCyan' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: `${row.color}22`, color: row.color }}
                  >
                    {row.fuel === 'EV' ? (
                      <Zap className="h-4.5 w-4.5" />
                    ) : (
                      <Fuel className="h-4.5 w-4.5" />
                    )}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-display text-sm font-bold text-white">{row.label}</h4>
                      {isWinner && (
                        <span className="rounded-full bg-cyan-500 px-2 py-0.5 text-[9.5px] font-bold text-slate-950">
                          Best 5-Yr TCO
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      ~{row.assumedMileage} {row.fuel === 'CNG' ? 'km/kg' : row.fuel === 'EV' ? 'km/kWh' : 'km/l'} ·{' '}
                      ₹{row.costPerKm.toFixed(2)}/km
                    </p>
                  </div>
                </div>

                <div className="text-right tabular-nums">
                  <p className="font-display text-base font-bold text-white">
                    {formatINR(row.monthlyFuel)}/mo
                  </p>
                  <p className="text-[10.5px] text-slate-400">
                    {row.fuel === 'Petrol'
                      ? 'Baseline upfront'
                      : `+₹${row.upfrontPremiumLakhs.toFixed(1)}L upfront`}
                  </p>
                </div>
              </div>

              {/* Relative 5-yr bar */}
              <div className="space-y-1">
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pctBar}%`, backgroundColor: row.color }}
                  />
                </div>
                <div className="flex justify-between text-[11px] tabular-nums">
                  <span className="text-slate-400">
                    5-Yr Fuel: <strong className="text-slate-200">{formatCompactINR(row.fiveYearFuel)}</strong>
                  </span>
                  <span className="text-amber-300 font-semibold">
                    {row.fuel === 'Petrol'
                      ? 'Baseline'
                      : row.breakEvenMonthsVsPetrol !== null
                      ? `Break-even: ${
                          row.breakEvenMonthsVsPetrol > 60
                            ? `${(row.breakEvenMonthsVsPetrol / 12).toFixed(1)} yrs`
                            : `${row.breakEvenMonthsVsPetrol} mo`
                        }`
                      : 'Never breaks even'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
