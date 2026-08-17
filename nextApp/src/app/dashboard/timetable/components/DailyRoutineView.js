'use client';

import React from 'react';
import {
  CheckSquare,
  Square,
  Clock,
  MapPin,
  FileText,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  Lock,
  Sparkles
} from 'lucide-react';
import { WEEKDAYS } from '../constants';

const DAY_ORDER = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

export default function DailyRoutineView({
  selectedDay,
  tasks,
  todayId,
  onToggleTask,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteTask,
}) {
  const dayObj = WEEKDAYS.find(d => d.id === selectedDay) || WEEKDAYS[0];
  const selectedIndex = DAY_ORDER[selectedDay] || 1;
  const todayIndex = DAY_ORDER[todayId] || 1;
  const isPastDay = selectedIndex < todayIndex;
  const isToday = selectedDay === todayId;

  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 max-w-5xl mx-auto w-full space-y-4 select-none animate-in fade-in duration-200">
      {/* Day Overview Banner */}
      <div
        className="p-6 rounded-3xl border shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
              Daily Routine & Class Schedule
            </span>
            {isPastDay && (
              <span
                className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              >
                <Lock size={10} />
                <span>Previous Day (Locked)</span>
              </span>
            )}
            {isToday && (
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-md"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Today
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            {dayObj.name} Schedule
          </h2>
          <p className="text-xs opacity-60">
            {completed} of {total} routines completed ({percent}%)
          </p>
        </div>

        {/* Progress Bar & Add */}
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="w-32 sm:w-44 space-y-1">
            <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${percent}%`, background: 'var(--text)' }}
              />
            </div>
          </div>

          {!isPastDay && (
            <button
              type="button"
              onClick={() => onOpenAddModal(selectedDay)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold shadow-xs transition-all hover:opacity-90 cursor-pointer shrink-0"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              <Plus size={13} />
              <span>Add Class</span>
            </button>
          )}
        </div>
      </div>

      {/* Routine Timeline Cards */}
      {tasks.length === 0 ? (
        <div
          className="p-12 rounded-3xl border shadow-2xs text-center flex flex-col items-center justify-center space-y-3"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <Calendar size={36} className="opacity-30" />
          <h3 className="text-base font-bold">No routines scheduled for {dayObj.name}</h3>
          <p className="text-xs opacity-60 max-w-sm">
            Add your classes, lectures, study blocks, workouts, and daily habits.
          </p>
          {!isPastDay && (
            <button
              type="button"
              onClick={() => onOpenAddModal(selectedDay)}
              className="px-4 py-2 rounded-2xl text-xs font-bold border hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shadow-2xs mt-2"
              style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
            >
              + Create First Class / Routine
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`p-5 rounded-3xl border shadow-2xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group ${
                isPastDay
                  ? 'opacity-60 bg-black/[0.02] dark:bg-white/[0.02]'
                  : task.completed
                  ? 'opacity-70'
                  : 'hover:scale-[1.005]'
              }`}
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              {/* Left Column: Checkbox & Info */}
              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                <button
                  type="button"
                  disabled={isPastDay}
                  onClick={() => !isPastDay && onToggleTask(selectedDay, task.id)}
                  className={`p-1 rounded transition-transform shrink-0 mt-0.5 ${
                    isPastDay
                      ? 'cursor-not-allowed opacity-50'
                      : 'cursor-pointer active:scale-90'
                  }`}
                  title={
                    isPastDay
                      ? 'Previous day tasks cannot be modified'
                      : task.completed
                      ? 'Mark Incomplete'
                      : 'Mark Completed'
                  }
                  style={{ color: 'var(--text)' }}
                >
                  {task.completed ? (
                    <CheckSquare size={20} />
                  ) : isPastDay ? (
                    <Lock size={18} className="opacity-40" />
                  ) : (
                    <Square size={20} className="opacity-40 hover:opacity-100" />
                  )}
                </button>

                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="flex items-center gap-1 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg border"
                      style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                    >
                      <Clock size={11} />
                      <span>{task.time}</span>
                    </span>

                    <span
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border"
                      style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                    >
                      {task.category}
                    </span>

                    {task.location && (
                      <span className="flex items-center gap-1 text-[11px] opacity-60">
                        <MapPin size={11} />
                        <span>{task.location}</span>
                      </span>
                    )}

                    {isPastDay && (
                      <span className="text-[10px] font-mono opacity-50">
                        [Archived]
                      </span>
                    )}
                  </div>

                  <h3 className={`text-base font-bold truncate ${task.completed ? 'line-through opacity-60' : ''}`}>
                    {task.title}
                  </h3>

                  {task.notes && (
                    <p className="text-xs opacity-60 pt-0.5 line-clamp-1">
                      {task.notes}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Column: Actions */}
              {!isPastDay && (
                <div className="flex items-center justify-end gap-1.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0" style={{ borderColor: 'var(--border)' }}>
                  <button
                    type="button"
                    onClick={() => onOpenEditModal(selectedDay, task)}
                    className="p-2 rounded-xl border opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    style={{ borderColor: 'var(--border)' }}
                    title="Edit task"
                  >
                    <Edit2 size={13} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteTask(selectedDay, task.id)}
                    className="p-2 rounded-xl border opacity-60 hover:opacity-100 hover:text-red-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    style={{ borderColor: 'var(--border)' }}
                    title="Delete task"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
