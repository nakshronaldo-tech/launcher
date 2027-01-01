'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, LayoutGrid, Fuel, GitCompareArrows } from 'lucide-react';

export type NavTab = 'best' | 'all' | 'fuel' | 'compare';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  matchCount: number;
  totalCount: number;
  compareCount: number;
}

const ITEMS: Array<{ id: NavTab; label: string; icon: React.ElementType }> = [
  { id: 'best', label: 'Best Match', icon: Sparkles },
  { id: 'all', label: 'All Cars', icon: LayoutGrid },
  { id: 'fuel', label: 'Fuel Calc', icon: Fuel },
  { id: 'compare', label: 'Compare', icon: GitCompareArrows },
];

export function BottomNav({
  activeTab,
  onSelect,
  matchCount,
  totalCount,
  compareCount,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 inset-x-0 z-50 px-3 pb-safe pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto max-w-lg rounded-2xl glass-panel-strong shadow-[0_12px_40px_rgba(0,0,0,0.65)] p-1.5 flex items-center justify-between gap-1">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`relative flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 px-1 transition-colors active:scale-95 ${
                isActive ? 'text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-b from-cyan-500/20 to-cyan-500/5 border border-cyan-400/30"
                />
              )}

              <div className="relative z-10">
                <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.3 : 1.9} />
                {item.id === 'best' && (
                  <span className="absolute -top-1.5 -right-3 rounded-full bg-cyan-500 px-1.5 py-[1px] text-[9px] font-bold text-slate-950 leading-tight tabular-nums">
                    {matchCount}
                  </span>
                )}
                {item.id === 'all' && (
                  <span className="absolute -top-1.5 -right-3.5 rounded-full bg-slate-700 px-1.5 py-[1px] text-[9px] font-semibold text-slate-200 leading-tight tabular-nums">
                    {totalCount}
                  </span>
                )}
                {item.id === 'compare' && compareCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 rounded-full bg-amber-500 px-1.5 py-[1px] text-[9px] font-bold text-slate-950 leading-tight tabular-nums">
                    {compareCount}
                  </span>
                )}
              </div>

              <span className="relative z-10 text-[10.5px] font-medium tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
