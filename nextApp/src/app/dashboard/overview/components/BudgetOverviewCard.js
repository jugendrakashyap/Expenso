'use client';

import React from 'react';
import Link from 'next/link';
import { Wallet, TrendingUp, ArrowRight, BarChart3 } from 'lucide-react';

export default function BudgetOverviewCard() {
  const weeklyData = [
    { day: 'Mon', amount: 450, percent: 45 },
    { day: 'Tue', amount: 800, percent: 80 },
    { day: 'Wed', amount: 300, percent: 30 },
    { day: 'Thu', amount: 950, percent: 95 },
    { day: 'Fri', amount: 600, percent: 60 },
    { day: 'Sat', amount: 200, percent: 20 },
    { day: 'Sun', amount: 700, percent: 70 },
  ];

  return (
    <div
      className="p-6 sm:p-7 rounded-3xl border shadow-xs transition-all flex flex-col justify-between space-y-5 relative overflow-hidden h-full min-h-[350px]"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl border flex items-center justify-center shadow-2xs shrink-0"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            <Wallet size={19} />
          </div>
          <div>
            <h3 className="font-extrabold text-base tracking-tight">Weekly Spending</h3>
            <p className="text-xs opacity-60 mt-0.5">Last 7 days expense analytics</p>
          </div>
        </div>

        <Link
          href="/dashboard/finance/budget"
          className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl border hover:bg-black/5 dark:hover:bg-white/10 transition-all shadow-2xs shrink-0"
          style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        >
          <span>Budget</span>
          <ArrowRight size={12} />
        </Link>
      </div>

      {/* Spending Bar Chart (Fixed Height & Responsive Bars) */}
      <div className="p-3.5 rounded-2xl border shadow-2xs space-y-2" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
        <div className="flex items-end justify-between h-28 gap-2 px-1">
          {weeklyData.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5 group">
              <div className="text-[10px] font-mono font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                ₹{d.amount}
              </div>
              <div className="w-full flex-1 flex items-end">
                <div
                  className="w-full rounded-lg transition-all duration-500 cursor-pointer shadow-2xs group-hover:opacity-100"
                  style={{
                    height: `${d.percent}%`,
                    background: 'var(--text)',
                    opacity: i === 3 ? 1 : 0.45,
                  }}
                />
              </div>
              <span className="text-[10px] font-mono font-bold opacity-60">{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Budget Limit Progress Meter */}
      <div
        className="p-3.5 rounded-2xl border space-y-1.5 shadow-2xs"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
      >
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>Monthly Budget Utilization</span>
          <span className="font-mono font-bold">42% Used</span>
        </div>
        <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: '42%', background: 'var(--text)' }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] opacity-60 font-mono">
          <span>₹21,000 spent</span>
          <span>₹50,000 limit</span>
        </div>
      </div>
    </div>
  );
}
