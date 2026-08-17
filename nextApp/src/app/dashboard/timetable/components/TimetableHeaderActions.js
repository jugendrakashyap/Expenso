'use client';

import React from 'react';
import { Plus, Clock, CalendarDays, Flame, CheckCircle2, RotateCcw, LayoutTemplate, History } from 'lucide-react';

export default function TimetableHeaderActions({
  viewMode,
  setViewMode,
  onOpenAddModal,
  onResetSchedule,
  onOpenVersionHistory,
  completedCount,
  totalCount,
}) {
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
      {/* Progress Badge */}
      <div
        className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)', color: 'var(--text)' }}
      >
        <CheckCircle2 size={13} className="opacity-60" />
        <span>Today: {completedCount}/{totalCount} Done ({percent}%)</span>
      </div>

      {/* View Mode Switcher */}
      <div
        className="flex items-center p-0.5 rounded-xl border shadow-2xs"
        style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
      >
        <button
          type="button"
          onClick={() => setViewMode('daily')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === 'daily' ? 'shadow-xs font-bold' : 'opacity-70 hover:opacity-100'
          }`}
          style={
            viewMode === 'daily'
              ? { background: 'var(--surface)', color: 'var(--text)', borderColor: 'var(--border)' }
              : { color: 'var(--text)' }
          }
        >
          <Clock size={13} />
          <span>Daily</span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('weekly')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === 'weekly' ? 'shadow-xs font-bold' : 'opacity-70 hover:opacity-100'
          }`}
          style={
            viewMode === 'weekly'
              ? { background: 'var(--surface)', color: 'var(--text)', borderColor: 'var(--border)' }
              : { color: 'var(--text)' }
          }
        >
          <CalendarDays size={13} />
          <span>Weekly Grid</span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('template')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === 'template' ? 'shadow-xs font-bold' : 'opacity-70 hover:opacity-100'
          }`}
          style={
            viewMode === 'template'
              ? { background: 'var(--surface)', color: 'var(--text)', borderColor: 'var(--border)' }
              : { color: 'var(--text)' }
          }
          title="Edit Master Template (Shapes all future schedules)"
        >
          <LayoutTemplate size={13} />
          <span>Master Template</span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('monthly')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === 'monthly' ? 'shadow-xs font-bold' : 'opacity-70 hover:opacity-100'
          }`}
          style={
            viewMode === 'monthly'
              ? { background: 'var(--surface)', color: 'var(--text)', borderColor: 'var(--border)' }
              : { color: 'var(--text)' }
          }
        >
          <Flame size={13} />
          <span>Consistency</span>
        </button>
      </div>

      {/* Version History Button */}
      <button
        type="button"
        onClick={onOpenVersionHistory}
        title="View Template Versions & History"
        className="p-1.5 rounded-xl border hover:bg-black/5 dark:hover:bg-white/10 transition-colors opacity-70 hover:opacity-100 cursor-pointer"
        style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
      >
        <History size={14} />
      </button>

      {/* Reset to College Timetable Button */}
      <button
        type="button"
        onClick={onResetSchedule}
        title="Reset to official B.Tech 5 CSE Schedule"
        className="p-1.5 rounded-xl border hover:bg-black/5 dark:hover:bg-white/10 transition-colors opacity-70 hover:opacity-100 cursor-pointer"
        style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
      >
        <RotateCcw size={14} />
      </button>

      {/* Add Class / Routine Button */}
      <button
        type="button"
        onClick={onOpenAddModal}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all hover:opacity-90 shadow-xs cursor-pointer"
        style={{ background: 'var(--text)', color: 'var(--bg)' }}
      >
        <Plus size={14} />
        <span>Add Class / Task</span>
      </button>
    </div>
  );
}
