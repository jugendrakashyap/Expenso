'use client';

import { AlertTriangle, Zap } from 'lucide-react';
import { CATEGORIES } from '../constants';

export default function CategoryCardsGrid({ stats, limits, onSelectCategory }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
      {CATEGORIES.map(({ key, label, color }) => {
        const spent = stats.cats[key];
        const monthlyLimit = limits[key] || 0;
        const effectiveLimit = monthlyLimit > 0 ? monthlyLimit * stats.monthCount : 0;
        const over = effectiveLimit > 0 && spent > effectiveLimit;
        const nearLimit = effectiveLimit > 0 && !over && spent >= effectiveLimit * 0.8;
        const barPct = effectiveLimit > 0
          ? Math.min(100, (spent / effectiveLimit) * 100)
          : (stats.totalIncome > 0 ? Math.min(100, (spent / stats.totalIncome) * 100) : 0);

        return (
          <div
            key={key}
            onClick={() => onSelectCategory(key)}
            className={`w-full flex flex-col justify-between p-3 sm:p-3.5 rounded-xl border bg-surface shadow-2xs relative cursor-pointer hover:-translate-y-0.5 hover:shadow-xs transition-all group ${
              over ? 'border-red-600' : nearLimit ? 'border-amber-500' : ''
            }`}
            style={!over && !nearLimit ? { borderColor: color } : undefined}
          >
            <div className="flex items-start justify-between gap-1 mb-1.5">
              <h3 className="text-xs font-semibold truncate text-text-muted">
                {label || key}
              </h3>
              {over && <span className="text-[9px] font-bold text-red-500 flex items-center gap-0.5 shrink-0"><AlertTriangle size={9} /> Over</span>}
              {nearLimit && !over && <span className="text-[9px] font-bold text-amber-500 flex items-center gap-0.5 shrink-0"><Zap size={9} /> Near</span>}
            </div>

            <div>
              <p className="text-lg sm:text-xl font-bold tracking-tight text-text">
                ₹{spent.toLocaleString()}
              </p>
              <p className="text-[10px] mt-0.5 truncate opacity-60 text-text-muted">
                {effectiveLimit > 0 ? `Limit: ₹${effectiveLimit.toLocaleString()}` : 'No limit'}
              </p>
            </div>

            <div className="w-full rounded-full h-1 mt-2.5 overflow-hidden bg-surface-muted">
              <div
                className={`h-1 rounded-full transition-all duration-500 ${
                  over ? 'bg-red-600' : nearLimit ? 'bg-amber-500' : ''
                }`}
                style={{
                  width: `${barPct}%`,
                  ...(!over && !nearLimit ? { backgroundColor: color } : {})
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
