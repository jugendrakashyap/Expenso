'use client';

import { ChevronLeft, ChevronRight, Plus, RefreshCw, Calendar as CalendarIcon, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/PageHeader';

export default function CalendarHeader({
  currentDate,
  onPrev,
  onNext,
  onToday,
  viewMode,
  setViewMode,
  onNewEvent,
  onRefresh,
  loading,
  isAuthenticatedGoogle
}) {
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const viewOptions = [
    { key: 'month', label: 'Month' },
    { key: 'week', label: 'Week' },
    { key: 'day', label: 'Day' },
    { key: 'agenda', label: 'Agenda' },
  ];

  return (
    <PageHeader title="Calendar">
      <div className="flex items-center gap-2 flex-wrap">
        {/* Google Sync Status Badge */}
        {isAuthenticatedGoogle && (
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium mr-1"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', background: 'var(--surface)' }}
          >
            <CheckCircle2 size={13} className="text-emerald-500" />
            <span>Google Synced</span>
          </div>
        )}

        {/* Sync / Refresh Button */}
        <button
          onClick={onRefresh}
          disabled={loading}
          className="p-2 rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
          style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
          title="Refresh Google Calendar"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>

        {/* Navigation & Date Label */}
        <div className="flex items-center gap-1 border rounded-lg p-0.5" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          <button
            onClick={onPrev}
            className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text)' }}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={onToday}
            className="px-2.5 py-1 text-xs font-semibold rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text)' }}
          >
            Today
          </button>
          <button
            onClick={onNext}
            className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text)' }}
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-0.5 border rounded-lg p-0.5" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          {viewOptions.map(v => (
            <button
              key={v.key}
              onClick={() => setViewMode(v.key)}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                viewMode === v.key ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={
                viewMode === v.key
                  ? { background: 'var(--text)', color: 'var(--bg)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Create Event Button */}
        <button
          onClick={onNewEvent}
          className="px-3.5 py-2 text-sm font-semibold rounded-lg transition-all hover:opacity-90 shadow-xs flex items-center gap-1.5 cursor-pointer"
          style={{ background: 'var(--text)', color: 'var(--bg)' }}
        >
          <Plus size={15} />
          <span>New Event</span>
        </button>
      </div>
    </PageHeader>
  );
}
