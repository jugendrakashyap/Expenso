'use client';

import React, { useState } from 'react';
import {
  Flame,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Award,
  ChevronLeft,
  ChevronRight,
  Filter,
  Sparkles,
  BarChart3,
  Check,
  RotateCcw
} from 'lucide-react';
import { calculateYearlyConsistency } from '../utils/consistencyUtils';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAYS_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function MonthlyStreakView({
  consistencyHistory = {},
  onUpdateConsistency,
}) {
  const currentYear = new Date().getFullYear();
  const currentMonthIdx = new Date().getMonth();

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(currentMonthIdx);
  const [subView, setSubView] = useState('detail'); // 'detail' (focused current month) | 'all' (12 months grid)

  const yearlyAnalytics = calculateYearlyConsistency(consistencyHistory, selectedYear);
  const selectedMonthData = yearlyAnalytics[selectedMonthIndex] || yearlyAnalytics[0];

  // Overall Year Statistics
  const overallActiveDays = yearlyAnalytics.reduce((acc, m) => acc + m.totalActiveDays, 0);
  const overallCompletedDays = yearlyAnalytics.reduce((acc, m) => acc + m.totalCompletedDays, 0);
  const overallRate = overallActiveDays > 0 ? Math.round((overallCompletedDays / overallActiveDays) * 100) : 0;
  const highestStreakYear = Math.max(...yearlyAnalytics.map(m => m.maxStreak), 0);

  const handleToggleDay = (dayObj) => {
    if (!onUpdateConsistency) return;
    const newCompleted = dayObj.isCompleted ? 0 : 5;
    const newTotal = 5;
    onUpdateConsistency(dayObj.dateKey, newCompleted, newTotal);
  };

  // Calculate Monday-based start offset for the focused month (0 = Mon, 6 = Sun)
  const firstDayDetailed = new Date(selectedMonthData.year, selectedMonthData.monthIndex, 1).getDay();
  const detailedStartOffset = (firstDayDetailed + 6) % 7;

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6 select-none animate-in fade-in duration-200">
      {/* Top Banner KPI Orbit */}
      <div
        className="p-6 rounded-3xl border shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Flame size={20} />
            </span>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
                Habit Tracking & Attendance
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Consistency Matrix {selectedYear}
              </h2>
            </div>
          </div>
          <p className="text-xs opacity-60">
            Track daily class attendance, study blocks, and evening job completion streaks.
          </p>
        </div>

        {/* Top 3 KPI Badges */}
        <div className="flex items-center gap-3 w-full md:w-auto flex-wrap">
          <div
            className="px-4 py-2.5 rounded-2xl border text-center flex-1 md:flex-initial space-y-0.5"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">
              Avg Consistency
            </span>
            <p className="text-xl font-extrabold font-mono">{overallRate}%</p>
          </div>

          <div
            className="px-4 py-2.5 rounded-2xl border text-center flex-1 md:flex-initial space-y-0.5"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">
              Best Streak
            </span>
            <p className="text-xl font-extrabold font-mono flex items-center justify-center gap-1">
              <span>{highestStreakYear}d</span>
              <Flame size={16} className="text-amber-500" />
            </p>
          </div>

          <div
            className="px-4 py-2.5 rounded-2xl border text-center flex-1 md:flex-initial space-y-0.5"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">
              Active Days
            </span>
            <p className="text-xl font-extrabold font-mono">
              {overallCompletedDays} <span className="text-xs opacity-50 font-normal">/ {overallActiveDays}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Subview Switcher Strip */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b pb-4" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center p-0.5 rounded-xl border shadow-2xs"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <button
              onClick={() => setSubView('detail')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                subView === 'detail' ? 'shadow-xs font-bold' : 'opacity-70 hover:opacity-100'
              }`}
              style={
                subView === 'detail'
                  ? { background: 'var(--surface)', color: 'var(--text)' }
                  : { color: 'var(--text)' }
              }
            >
              Month Breakdown
            </button>

            <button
              onClick={() => setSubView('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                subView === 'all' ? 'shadow-xs font-bold' : 'opacity-70 hover:opacity-100'
              }`}
              style={
                subView === 'all'
                  ? { background: 'var(--surface)', color: 'var(--text)' }
                  : { color: 'var(--text)' }
              }
            >
              All 12 Months
            </button>
          </div>
        </div>

        {/* Year Switcher (Minimum 2026) */}
        <div className="flex items-center gap-2 text-xs font-bold">
          <button
            disabled={selectedYear <= 2026}
            onClick={() => setSelectedYear(y => Math.max(2026, y - 1))}
            className={`p-1.5 rounded-xl border transition-colors ${
              selectedYear <= 2026
                ? 'opacity-30 cursor-not-allowed'
                : 'hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer'
            }`}
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
            title={selectedYear <= 2026 ? "Tracking starts from 2026" : "Previous year"}
          >
            <ChevronLeft size={14} />
          </button>
          <span className="px-2 font-mono">{selectedYear}</span>
          <button
            onClick={() => setSelectedYear(y => y + 1)}
            className="p-1.5 rounded-xl border hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
            title="Next year"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* VIEW 1: ALL 12 MONTHS GRID (Ordered Mon - Sun) */}
      {subView === 'all' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-in fade-in duration-300">
          {yearlyAnalytics.map((month) => {
            const isCurrent = month.monthIndex === currentMonthIdx && month.year === currentYear;
            const firstDayMonth = new Date(month.year, month.monthIndex, 1).getDay();
            const monthOffset = (firstDayMonth + 6) % 7;

            return (
              <div
                key={month.monthName}
                onClick={() => {
                  setSelectedMonthIndex(month.monthIndex);
                  setSubView('detail');
                }}
                className={`p-5 rounded-3xl border shadow-2xs space-y-3 cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between ${
                  isCurrent ? 'ring-2 ring-neutral-400 dark:ring-neutral-600' : ''
                }`}
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-extrabold text-sm">{month.monthName}</h4>
                    {isCurrent && (
                      <span
                        className="text-[9px] font-bold px-1.5 py-0.2 rounded"
                        style={{ background: 'var(--text)', color: 'var(--bg)' }}
                      >
                        Active
                      </span>
                    )}
                  </div>
                  <ChevronRight size={14} className="opacity-40" />
                </div>

                {/* Progress Strip */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="opacity-60 text-[11px]">Consistency</span>
                    <span className="font-mono font-extrabold text-sm">{month.consistencyRate}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${month.consistencyRate}%`, background: 'var(--text)' }}
                    />
                  </div>
                </div>

                {/* Weekday Labels (M T W T F S S) */}
                <div className="grid grid-cols-7 gap-1 text-center text-[8px] font-mono font-bold opacity-40">
                  {WEEKDAYS_SHORT.map((w, idx) => (
                    <span key={idx}>{w}</span>
                  ))}
                </div>

                {/* Mini Heatmap Dates Preview Starting with Monday */}
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: monthOffset }).map((_, idx) => (
                    <div key={`empty_m_${idx}`} className="w-full aspect-square opacity-0" />
                  ))}

                  {month.days.map((d) => (
                    <div
                      key={d.dayNum}
                      title={`Day ${d.dayNum}: ${d.isCompleted ? 'Completed' : d.isPast ? 'Missed' : 'Upcoming'}`}
                      className={`w-full aspect-square rounded-[4px] flex items-center justify-center text-[8px] font-mono font-bold transition-opacity border ${
                        d.isCompleted
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-black border-transparent'
                          : d.isPartial
                          ? 'bg-neutral-500 text-white opacity-70 border-transparent'
                          : d.hasRecord
                          ? 'bg-black/10 dark:bg-white/10 opacity-70'
                          : d.isPast
                          ? 'bg-black/5 dark:bg-white/5 opacity-50'
                          : 'bg-black/5 dark:bg-white/5 opacity-25'
                      }`}
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <span>{d.dayNum}</span>
                    </div>
                  ))}
                </div>

                {/* Card Footer Stats */}
                <div className="pt-2 border-t flex items-center justify-between text-[11px] opacity-60" style={{ borderColor: 'var(--border)' }}>
                  <span>{month.totalCompletedDays} / {month.totalActiveDays || month.days.length} Days</span>
                  <span className="flex items-center gap-1 font-mono">
                    <Flame size={11} className="text-amber-500" />
                    {month.maxStreak}d streak
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: FOCUSED MONTH HEATMAP (Ordered Mon - Sun) */}
      {subView === 'detail' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Focused Month Controls */}
          <div
            className="p-6 rounded-3xl border shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedMonthIndex(m => (m > 0 ? m - 1 : 11))}
                className="p-2 rounded-xl border hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                style={{ borderColor: 'var(--border)' }}
              >
                <ChevronLeft size={16} />
              </button>
              <div>
                <h3 className="text-xl font-extrabold">
                  {selectedMonthData.monthName} {selectedMonthData.year}
                </h3>
                <p className="text-xs opacity-60">
                  {selectedMonthData.totalCompletedDays} of {selectedMonthData.totalActiveDays || selectedMonthData.days.length} active days completed ({selectedMonthData.consistencyRate}%)
                </p>
              </div>
              <button
                onClick={() => setSelectedMonthIndex(m => (m < 11 ? m + 1 : 0))}
                className="p-2 rounded-xl border hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                style={{ borderColor: 'var(--border)' }}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (window.confirm('Reset all consistency history to clean 0%?')) {
                    localStorage.removeItem('expenso_timetable_consistency_v2');
                    localStorage.removeItem('expenso_timetable_consistency');
                    if (onUpdateConsistency) {
                      onUpdateConsistency(null, null, null, true);
                    }
                  }
                }}
                className="px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer opacity-70 hover:opacity-100"
                style={{ borderColor: 'var(--border)' }}
                title="Reset consistency records"
              >
                Reset History
              </button>

              <button
                onClick={() => setSubView('all')}
                className="px-4 py-2 rounded-xl border text-xs font-bold hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                style={{ borderColor: 'var(--border)' }}
              >
                ← View All Months
              </button>
            </div>
          </div>

          {/* Full Weekday Heatmap Grid Starting With Monday */}
          <div
            className="p-6 rounded-3xl border shadow-2xs space-y-4"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider opacity-60">
                Daily Calendar Heatmap (Starts Monday • Click any tile to toggle attendance)
              </h4>
              <div className="flex items-center gap-3 text-[11px] opacity-70">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-black/10 dark:bg-white/10" /> Missed / Rest
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-neutral-900 dark:bg-white" /> Completed
                </span>
              </div>
            </div>

            {/* 7-Day Header (Mon - Sun) */}
            <div className="grid grid-cols-7 gap-2.5 text-center text-xs font-mono font-bold opacity-60 border-b pb-2" style={{ borderColor: 'var(--border)' }}>
              {WEEKDAYS.map((w, idx) => (
                <div key={w} className={idx >= 5 ? 'opacity-50' : ''}>
                  {w}
                </div>
              ))}
            </div>

            {/* 7-Column Day Tiles */}
            <div className="grid grid-cols-7 gap-2.5 pt-2">
              {/* Empty leading padding for days before 1st of month */}
              {Array.from({ length: detailedStartOffset }).map((_, idx) => (
                <div key={`empty_det_${idx}`} className="w-full aspect-square opacity-0 pointer-events-none" />
              ))}

              {/* Day Tiles */}
              {selectedMonthData.days.map((d) => (
                <div
                  key={d.dayNum}
                  onClick={() => handleToggleDay(d)}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center space-y-1 transition-all cursor-pointer hover:scale-105 ${
                    d.isToday ? 'ring-2 ring-blue-500' : ''
                  }`}
                  style={{
                    background: d.isCompleted
                      ? 'var(--text)'
                      : 'var(--surface-muted)',
                    borderColor: 'var(--border)',
                    color: d.isCompleted ? 'var(--bg)' : 'var(--text)',
                  }}
                >
                  <span className="text-[10px] font-mono opacity-70">Day</span>
                  <span className="text-base font-extrabold font-mono">{d.dayNum}</span>
                  {d.isCompleted ? (
                    <CheckCircle2 size={12} className="opacity-80" />
                  ) : (
                    <span className="text-[9px] opacity-40 font-mono">
                      {d.hasRecord ? `${d.completedCount}/${d.totalCount}` : '—'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
