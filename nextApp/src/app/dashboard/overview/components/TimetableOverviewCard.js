'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Clock, CheckSquare, Square, MapPin, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import {
  getMasterTemplate,
  updateDailyTaskInstance,
  getTodayDateKey
} from '../../timetable/utils/templateManager';
import { recordDailyConsistency } from '../../timetable/utils/consistencyUtils';

export default function TimetableOverviewCard() {
  const [todayTasks, setTodayTasks] = useState([]);
  const [todayName, setTodayName] = useState('Today');

  const loadTodaySchedule = () => {
    const now = new Date();
    const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayId = dayMap[now.getDay()];
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    setTodayName(dayNames[now.getDay()]);

    const master = getMasterTemplate();
    const tasks = master[todayId] || [];
    setTodayTasks(tasks);
  };

  useEffect(() => {
    loadTodaySchedule();
  }, []);

  const handleToggle = (taskId) => {
    const now = new Date();
    const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayId = dayMap[now.getDay()];
    const todayKey = getTodayDateKey();

    const updated = todayTasks.map(t =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setTodayTasks(updated);

    // Save instance and update consistency
    updateDailyTaskInstance(todayKey, todayId, taskId);
    const completed = updated.filter(t => t.completed).length;
    recordDailyConsistency(todayKey, completed, updated.length);
  };

  const completedCount = todayTasks.filter(t => t.completed).length;
  const totalCount = todayTasks.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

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
      <div className="absolute top-0 right-0 w-36 h-36 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl border flex items-center justify-center shadow-2xs shrink-0"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <Clock size={19} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base tracking-tight">{todayName}'s Routine</h3>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Today
              </span>
            </div>
            <p className="text-xs opacity-60 mt-0.5">
              {completedCount} of {totalCount} routines completed ({percent}%)
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/timetable"
          className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl border hover:bg-black/5 dark:hover:bg-white/10 transition-all shadow-2xs shrink-0"
          style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        >
          <span>Timetable</span>
          <ArrowRight size={12} />
        </Link>
      </div>

      {/* Progress Bar Strip */}
      <div className="space-y-1.5 z-10">
        <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${percent}%`, background: 'var(--text)' }}
          />
        </div>
      </div>

      {/* Task List Capsules (Expanded) */}
      <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[260px] pr-1 z-10">
        {todayTasks.length === 0 ? (
          <div className="py-12 text-center text-xs opacity-50 space-y-1">
            <Clock size={28} className="mx-auto opacity-30 mb-2" />
            <p className="font-bold">No routines scheduled for today</p>
            <p className="text-[11px]">Add your classes and tasks in the Timetable app.</p>
          </div>
        ) : (
          todayTasks.map((task) => (
            <div
              key={task.id}
              onClick={() => handleToggle(task.id)}
              className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                task.completed
                  ? 'opacity-50'
                  : 'hover:scale-[1.008] hover:shadow-2xs'
              }`}
              style={{
                background: 'var(--surface-muted)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  className="shrink-0 p-0.5 cursor-pointer"
                  style={{ color: 'var(--text)' }}
                >
                  {task.completed ? (
                    <CheckSquare size={18} />
                  ) : (
                    <Square size={18} className="opacity-40 hover:opacity-100" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <h4 className={`text-xs font-bold truncate ${task.completed ? 'line-through' : ''}`}>
                    {task.title}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] opacity-60 font-mono mt-0.5">
                    <span>{task.time}</span>
                    {task.location && <span>• {task.location}</span>}
                  </div>
                </div>
              </div>

              <span
                className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-lg border shrink-0"
                style={{ borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--text-muted)' }}
              >
                {task.category.split(' ')[0]}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Footer Pill */}
      <div className="pt-2 border-t flex items-center justify-between text-[11px] opacity-60 z-10" style={{ borderColor: 'var(--border)' }}>
        <span>{totalCount} scheduled activities today</span>
        <Link
          href="/dashboard/timetable"
          className="font-bold hover:underline opacity-80 hover:opacity-100 flex items-center gap-1"
        >
          <span>Manage Schedule</span>
          <ArrowRight size={11} />
        </Link>
      </div>
    </div>
  );
}
