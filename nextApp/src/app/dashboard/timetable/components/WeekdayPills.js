'use client';

import React from 'react';
import { WEEKDAYS } from '../constants';

export default function WeekdayPills({
  selectedDay,
  onSelectDay,
  timetableData,
  todayId,
}) {
  return (
    <div
      className="flex items-center gap-2 px-4 sm:px-6 md:px-8 py-2.5 border-b overflow-x-auto select-none no-scrollbar shrink-0"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      {WEEKDAYS.map((day) => {
        const isSelected = selectedDay === day.id;
        const isToday = todayId === day.id;
        const tasks = timetableData[day.id] || [];
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        return (
          <button
            key={day.id}
            onClick={() => onSelectDay(day.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border shrink-0 ${
              isSelected
                ? 'shadow-2xs font-bold'
                : 'opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5'
            }`}
            style={{
              background: isSelected ? 'var(--surface-muted)' : 'transparent',
              borderColor: isSelected ? 'var(--border)' : 'transparent',
              color: 'var(--text)',
            }}
          >
            <span className="font-bold">{day.name}</span>

            {isToday && (
              <span
                className="text-[10px] font-bold px-1.5 py-0.2 rounded"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Today
              </span>
            )}

            {/* Completion Badge */}
            <span
              className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md border"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text-muted)'
              }}
            >
              {completed}/{total}
            </span>
          </button>
        );
      })}
    </div>
  );
}
