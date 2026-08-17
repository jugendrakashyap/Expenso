'use client';

import React from 'react';
import { Clock, Plus, MapPin, Lock } from 'lucide-react';
import { WEEKDAYS } from '../constants';

const DAY_ORDER = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

export default function WeeklyGridView({
  timetableData,
  onSelectDay,
  onOpenAddModal,
  onOpenEditModal,
  todayId,
}) {
  const todayIndex = DAY_ORDER[todayId] || 1;

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full space-y-4 select-none">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Weekly Schedule Matrix</h2>
          <p className="text-xs opacity-60">Full 7-day academic & routine overview</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3.5 items-start">
        {WEEKDAYS.map((day) => {
          const tasks = timetableData[day.id] || [];
          const dayIndex = DAY_ORDER[day.id] || 1;
          const isPast = dayIndex < todayIndex;
          const isToday = todayId === day.id;

          return (
            <div
              key={day.id}
              className={`rounded-3xl border shadow-2xs p-4 space-y-3 flex flex-col justify-between min-h-[380px] ${
                isToday
                  ? 'ring-2 ring-neutral-400 dark:ring-neutral-600'
                  : isPast
                  ? 'opacity-65 bg-black/[0.02] dark:bg-white/[0.02]'
                  : ''
              }`}
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              {/* Day Column Header */}
              <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-xs">{day.name}</h3>
                  {isToday && (
                    <span
                      className="text-[9px] font-bold px-1.5 py-0.2 rounded"
                      style={{ background: 'var(--text)', color: 'var(--bg)' }}
                    >
                      Today
                    </span>
                  )}
                  {isPast && (
                    <span className="opacity-40" title="Past Day (Locked)">
                      <Lock size={10} />
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-mono opacity-60 font-bold">
                  {tasks.length}
                </span>
              </div>

              {/* Task Items in Day Column */}
              <div className="flex-1 space-y-2 overflow-y-auto">
                {tasks.length === 0 ? (
                  <div className="py-8 text-center text-[11px] opacity-40">
                    No classes
                  </div>
                ) : (
                  tasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => !isPast && onOpenEditModal(day.id, task)}
                      className={`p-2.5 rounded-2xl border shadow-2xs transition-all space-y-1 ${
                        isPast
                          ? 'cursor-not-allowed opacity-60'
                          : 'hover:scale-[1.02] cursor-pointer'
                      } ${task.completed ? 'opacity-50 line-through' : ''}`}
                      style={{
                        background: 'var(--surface-muted)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono opacity-70">
                        <span>{task.time.split('-')[0].trim()}</span>
                        <span className="uppercase text-[9px] font-bold">{task.category.split(' ')[0]}</span>
                      </div>
                      <h4 className="text-xs font-bold truncate">{task.title}</h4>
                      {task.location && (
                        <p className="text-[10px] opacity-60 truncate">📍 {task.location}</p>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Add Task Button */}
              {!isPast ? (
                <button
                  type="button"
                  onClick={() => onOpenAddModal(day.id)}
                  className="w-full py-1.5 rounded-xl border border-dashed hover:border-solid text-[11px] font-bold flex items-center justify-center gap-1 hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer opacity-70 hover:opacity-100 shrink-0"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                >
                  <Plus size={12} />
                  <span>Add</span>
                </button>
              ) : (
                <div className="w-full py-1 text-center text-[10px] font-mono opacity-40">
                  Archived
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
