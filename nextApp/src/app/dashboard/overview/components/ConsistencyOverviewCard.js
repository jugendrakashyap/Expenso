'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Flame, ArrowRight, CheckCircle2, TrendingUp, CalendarDays } from 'lucide-react';
import {
  loadConsistencyHistory,
  calculateYearlyConsistency
} from '../../timetable/utils/consistencyUtils';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ConsistencyOverviewCard() {
  const [currentMonthData, setCurrentMonthData] = useState(null);

  useEffect(() => {
    const history = loadConsistencyHistory();
    const currentYear = new Date().getFullYear();
    const currentMonthIdx = new Date().getMonth();
    const analytics = calculateYearlyConsistency(history, currentYear);
    setCurrentMonthData(analytics[currentMonthIdx] || null);
  }, []);

  if (!currentMonthData) return null;

  // Calculate first day of the month offset starting with Monday (0 = Mon, 6 = Sun)
  const firstDay = new Date(currentMonthData.year, currentMonthData.monthIndex, 1).getDay();
  const startOffset = (firstDay + 6) % 7;

  return (
    <div
      className="p-6 sm:p-7 rounded-[32px] border shadow-xs transition-all flex flex-col justify-between space-y-5 relative overflow-hidden h-full min-h-[420px]"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      {/* Decorative Accent Glow */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl border flex items-center justify-center shadow-2xs text-amber-500 shrink-0"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <Flame size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-base tracking-tight">{currentMonthData.monthName} Consistency</h3>
            <p className="text-xs opacity-60 mt-0.5">Routine attendance & habit streaks</p>
          </div>
        </div>

        <Link
          href="/dashboard/timetable"
          className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl border hover:bg-black/5 dark:hover:bg-white/10 transition-all shadow-2xs shrink-0"
          style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        >
          <span>Breakdown</span>
          <ArrowRight size={12} />
        </Link>
      </div>

      {/* 3-Capsule KPI Strip */}
      <div className="grid grid-cols-3 gap-2.5 z-10">
        {/* Attendance Rate */}
        <div
          className="p-3 sm:p-3.5 rounded-2xl border flex flex-col items-center justify-center text-center space-y-0.5 shadow-2xs"
          style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
        >
          <span className="text-xl sm:text-2xl font-extrabold font-mono">{currentMonthData.consistencyRate}%</span>
          <span className="text-[9px] uppercase font-bold tracking-wider opacity-60">
            Attendance
          </span>
        </div>

        {/* Best Streak */}
        <div
          className="p-3 sm:p-3.5 rounded-2xl border flex flex-col items-center justify-center text-center space-y-0.5 shadow-2xs"
          style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
        >
          <p className="text-xl sm:text-2xl font-extrabold font-mono flex items-center justify-center gap-1">
            <span>{currentMonthData.maxStreak}</span>
            <Flame size={16} className="text-amber-500" />
          </p>
          <span className="text-[9px] uppercase font-bold tracking-wider opacity-60">
            Streak
          </span>
        </div>

        {/* Active Days */}
        <div
          className="p-3 sm:p-3.5 rounded-2xl border flex flex-col items-center justify-center text-center space-y-0.5 shadow-2xs"
          style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
        >
          <p className="text-xl sm:text-2xl font-extrabold font-mono">
            {currentMonthData.totalCompletedDays}
            <span className="text-xs font-normal opacity-50 font-sans">/{currentMonthData.totalActiveDays || currentMonthData.days.length}</span>
          </p>
          <span className="text-[9px] uppercase font-bold tracking-wider opacity-60">
            Active
          </span>
        </div>
      </div>

      {/* Weekday Calendar Heatmap Matrix (Mon - Sun) */}
      <div className="space-y-1.5 z-10 pt-1">
        <div className="flex items-center justify-between text-[11px] opacity-60">
          <span className="font-semibold">{currentMonthData.monthName} Matrix (Mon-Sun)</span>
          <span className="font-mono">{currentMonthData.year}</span>
        </div>

        {/* 7-Day Column Headers (Mon to Sun) */}
        <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-bold font-mono opacity-60 pb-0.5">
          {WEEKDAYS.map((wd, i) => (
            <div key={wd} className={i >= 5 ? 'opacity-50' : ''}>
              {wd}
            </div>
          ))}
        </div>

        {/* Calendar Day Tiles Grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty offset padding for days prior to 1st of month */}
          {Array.from({ length: startOffset }).map((_, idx) => (
            <div key={`empty_${idx}`} className="w-full aspect-square rounded-md opacity-0 pointer-events-none" />
          ))}

          {/* Actual Month Days */}
          {currentMonthData.days.map((d) => (
            <div
              key={d.dayNum}
              title={`Day ${d.dayNum}: ${d.isCompleted ? 'Completed' : d.isPast ? 'Missed' : 'Upcoming'}`}
              className={`w-full aspect-square rounded-md flex items-center justify-center text-[9px] font-mono font-bold transition-all hover:scale-110 border ${
                d.isToday ? 'ring-2 ring-blue-500 font-extrabold' : ''
              }`}
              style={{
                background: d.isCompleted
                  ? 'var(--text)'
                  : d.isPartial
                  ? 'var(--surface-muted)'
                  : 'var(--surface-muted)',
                borderColor: 'var(--border)',
                color: d.isCompleted ? 'var(--bg)' : 'var(--text)',
              }}
            >
              <span>{d.dayNum}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="pt-2 border-t flex items-center justify-between text-[11px] opacity-60 z-10" style={{ borderColor: 'var(--border)' }}>
        <span>{currentMonthData.totalTasksCompleted} completed routines</span>
        <span className="font-mono font-bold">Month of {currentMonthData.monthName}</span>
      </div>
    </div>
  );
}
