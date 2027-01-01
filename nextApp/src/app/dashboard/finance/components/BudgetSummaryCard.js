'use client';

import Link from 'next/link';
import { ArrowRight, Plus, Wallet } from 'lucide-react';
import { CATEGORIES } from '../budget/constants';
import { formatINR, formatShortDate } from '../constants';

export default function BudgetSummaryCard({ entries, onAddEntry }) {
  const categoryTotals = {};
  CATEGORIES.forEach((c) => {
    categoryTotals[c.key] = 0;
  });

  let totalSpent = 0;
  let loanFundedIncome = 0;

  entries.forEach((entry) => {
    if (String(entry.incomeSource || '').toLowerCase().includes('loan')) {
      loanFundedIncome += Number(entry.amount) || 0;
    }
    entry.expenses?.forEach((exp) => {
      const amt = Number(exp.amount) || 0;
      totalSpent += amt;
      if (exp.category in categoryTotals) {
        categoryTotals[exp.category] += amt;
      }
    });
  });

  const topCategories = CATEGORIES.map((c) => ({
    ...c,
    spent: categoryTotals[c.key] || 0,
  }))
    .filter((c) => c.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);

  const recentEntries = entries.slice(0, 5);

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 flex flex-col gap-5 shadow-2xs">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl border border-border bg-surface-muted flex items-center justify-center shrink-0">
            <Wallet size={18} className="text-text" />
          </div>
          <div>
            <h2 className="text-base font-bold text-text">Budget Overview</h2>
            <p className="text-xs text-text-muted">Top spending categories & recent entries</p>
          </div>
        </div>
        <button
          onClick={onAddEntry}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border bg-surface-muted text-text hover:opacity-80 cursor-pointer shrink-0"
        >
          <Plus size={13} />
          <span>Entry</span>
        </button>
      </div>

      {/* Loan-funded income callout */}
      {loanFundedIncome > 0 && (
        <div className="rounded-xl border border-blue-500/25 bg-blue-500/10 px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="text-blue-600 dark:text-blue-400 font-medium">
            Income funded via Loans (Student / TVS)
          </span>
          <span className="font-bold text-blue-600 dark:text-blue-400">
            {formatINR(loanFundedIncome)}
          </span>
        </div>
      )}

      {/* Top Categories */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Top Categories
          </h3>
          <span className="text-[11px] font-semibold text-text-muted">
            Total: {formatINR(totalSpent)}
          </span>
        </div>

        {topCategories.length > 0 ? (
          <div className="space-y-2.5">
            {topCategories.map((cat) => {
              const pct = totalSpent > 0 ? Math.min(100, (cat.spent / totalSpent) * 100) : 0;
              return (
                <div key={cat.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-text">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.label || cat.key}
                    </span>
                    <span className="text-text-muted font-medium">
                      {formatINR(cat.spent)} ({Math.round(pct)}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-muted overflow-hidden">
                    <div
                      className="h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-text-muted rounded-xl border border-dashed border-border">
            No categorized expenses recorded in this period.
          </div>
        )}
      </div>

      {/* Recent Entries */}
      <div className="space-y-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Recent Income Entries
        </h3>
        {recentEntries.length > 0 ? (
          <div className="rounded-xl border border-border overflow-hidden divide-y divide-border">
            {recentEntries.map((entry) => (
              <div
                key={entry._id}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs hover:bg-surface-muted/60 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-text truncate">{entry.incomeSource || 'Income'}</p>
                  <p className="text-[10px] text-text-muted">{formatShortDate(entry.date)}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-emerald-600 dark:text-emerald-400">
                    +{formatINR(entry.amount)}
                  </p>
                  <p className="text-[10px] text-text-muted">
                    {entry.expenses?.length || 0} expenses
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-muted py-3 text-center">No entries found.</p>
        )}
      </div>

      <Link
        href="/dashboard/finance/budget"
        className="mt-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-border text-xs font-semibold text-text hover:bg-surface-muted transition-colors"
      >
        <span>Manage Full Budget</span>
        <ArrowRight size={13} />
      </Link>
    </div>
  );
}
