'use client';

import React from 'react';
import Link from 'next/link';
import { Wallet, TrendingUp, ArrowRight, BarChart3 } from 'lucide-react';

export default function BudgetOverviewCard() {
  const weeklyData = [
    { day: 'Mon', amount: 450, height: 45 },
    { day: 'Tue', amount: 800, height: 80 },
    { day: 'Wed', amount: 300, height: 30 },
    { day: 'Thu', amount: 950, height: 95 },
    { day: 'Fri', amount: 600, height: 60 },
    { day: 'Sat', amount: 200, height: 20 },
    { day: 'Sun', amount: 700, height: 70 },
  ];

  return (
    <div
      className="p-6 rounded-3xl border shadow-2xs space-y-5 flex flex-col justify-between"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
            <Wallet size={16} />
          </div>
          <div>
            <h3 className="font-bold text-sm">Weekly Spending</h3>
            <p className="text-[11px] opacity-60">Last 7 days analytics</p>
          </div>
        </div>

        <Link
          href="/dashboard/budget"
          className="text-xs font-semibold flex items-center gap-1 hover:underline opacity-80 hover:opacity-100"
        >
          <span>View Details</span>
          <ArrowRight size={12} />
        </Link>
      </div>

      {/* Spending Bar Chart */}
      <div className="space-y-2">
        <div className="flex items-end justify-between h-28 gap-2 px-2 pt-4">
          {weeklyData.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group">
              <div className="text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                ₹{d.amount}
              </div>
              <div
                className="w-full rounded-md transition-all duration-300 cursor-pointer"
                style={{
                  height: `${d.height}%`,
                  background: 'var(--text)',
                  opacity: i === 3 ? 1 : 0.4,
                }}
              />
              <span className="text-[10px] font-medium opacity-60">{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Budget Limit Progress Meter */}
      <div
        className="p-3.5 rounded-2xl border space-y-1.5"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
      >
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>Monthly Utilization</span>
          <span className="font-mono">42% Used</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: '42%', background: 'var(--text)' }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] opacity-60">
          <span>₹21,000 spent</span>
          <span>₹50,000 goal</span>
        </div>
      </div>
    </div>
  );
}
