'use client';

import { AlertTriangle, Zap } from 'lucide-react';

export default function FinancialSummaryCard({ stats, limits, transactionCount = 0 }) {
  const monthlyLimit = limits['TOTAL_INCOME'] || 0;
  const effectiveLimit = monthlyLimit > 0 ? monthlyLimit * stats.monthCount : 0;
  const over = effectiveLimit > 0 && stats.totalIncome > effectiveLimit;
  const nearLimit = effectiveLimit > 0 && !over && stats.totalIncome >= effectiveLimit * 0.8;
  const spentPct = stats.totalIncome > 0 ? Math.min(100, (stats.totalExpense / stats.totalIncome) * 100) : 0;
  const isPositiveSavings = stats.savings >= 0;

  return (
    <div
      className="w-full border p-3.5 sm:p-4 rounded-xl shadow-2xs relative flex flex-col justify-between transition-all"
      style={{
        borderColor: over ? '#dc2626' : nearLimit ? '#f59e0b' : 'var(--border)',
        background: 'var(--surface)'
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-0 divide-y md:divide-y-0 md:divide-x" style={{ borderColor: 'var(--border)' }}>
        {/* 1. Income Column */}
        <div className="md:pr-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Total Income
            </h3>
            {over && <span className="text-[9px] font-bold text-red-500 flex items-center gap-0.5"><AlertTriangle size={10} /> Over</span>}
            {nearLimit && !over && <span className="text-[9px] font-bold text-amber-500 flex items-center gap-0.5"><Zap size={10} /> Near</span>}
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
              ₹{stats.totalIncome.toLocaleString()}
            </p>
            <p className="text-[10px] mt-0.5 font-medium opacity-60" style={{ color: 'var(--text-muted)' }}>
              {effectiveLimit > 0 ? `Target: ₹${effectiveLimit.toLocaleString()}${stats.monthCount > 1 ? ` (${stats.monthCount}mo)` : ''}` : 'No limit set'}
            </p>
          </div>
        </div>

        {/* 2. Spent Column */}
        <div className="pt-2 md:pt-0 md:px-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Total Spent
            </h3>
            <span
              className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
              style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
            >
              {stats.totalIncome > 0 ? `${Math.round(spentPct)}%` : '0%'}
            </span>
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-bold tracking-tight text-rose-500 dark:text-rose-400">
              ₹{stats.totalExpense.toLocaleString()}
            </p>
            <p className="text-[10px] mt-0.5 font-medium" style={{ color: 'var(--text-muted)' }}>
              Across {transactionCount} transactions
            </p>
          </div>
        </div>

        {/* 3. Net Savings Column */}
        <div className="pt-2 md:pt-0 md:pl-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Net Savings
            </h3>
            <span
              className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
              style={{
                background: isPositiveSavings ? 'rgba(22, 163, 74, 0.12)' : 'rgba(220, 38, 38, 0.12)',
                color: isPositiveSavings ? '#16a34a' : '#dc2626'
              }}
            >
              {isPositiveSavings ? `${Math.round(stats.savingsPct)}% saved` : 'Deficit'}
            </span>
          </div>
          <div>
            <p
              className="text-xl sm:text-2xl font-bold tracking-tight"
              style={{ color: isPositiveSavings ? '#16a34a' : '#dc2626' }}
            >
              ₹{Math.abs(stats.savings).toLocaleString()}
            </p>
            <p className="text-[10px] mt-0.5 font-medium" style={{ color: 'var(--text-muted)' }}>
              {isPositiveSavings ? 'Remaining balance' : 'Budget deficit'}
            </p>
          </div>
        </div>
      </div>

      {/* Full-width visual spend progress bar */}
      <div className="w-full rounded-full h-1.5 mt-3 overflow-hidden" style={{ background: 'var(--surface-muted)' }}>
        <div
          className="h-1.5 rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${spentPct}%`,
            background: spentPct > 90 ? '#dc2626' : spentPct > 75 ? '#f59e0b' : '#16a34a'
          }}
        />
      </div>
    </div>
  );
}
