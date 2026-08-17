'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Clock,
  Flame,
  CheckSquare,
  Square,
  MapPin,
  ArrowRight,
  Sparkles,
  Calendar,
  ChevronRight,
  CheckCircle2
} from 'lucide-react';
import {
  getMasterTemplate,
  updateDailyTaskInstance,
  getTodayDateKey
} from '../../timetable/utils/templateManager';
import {
  loadConsistencyHistory,
  calculateYearlyConsistency,
  recordDailyConsistency
} from '../../timetable/utils/consistencyUtils';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export default function TimetableConsistencyCard() {
  const [todayTasks, setTodayTasks] = useState([]);
  const [todayName, setTodayName] = useState('Today');
  const [currentMonthData, setCurrentMonthData] = useState(null);

  const loadData = () => {
    // 1. Load Today's Timetable Tasks
    const now = new Date();
    const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayId = dayMap[now.getDay()];
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    setTodayName(dayNames[now.getDay()]);

    const master = getMasterTemplate();
    const tasks = master[todayId] || [];
    setTodayTasks(tasks);

    // 2. Load Current Month Consistency Data
    const history = loadConsistencyHistory();
    const currentYear = now.getFullYear();
    const currentMonthIdx = now.getMonth();
    const analytics = calculateYearlyConsistency(history, currentYear);
    setCurrentMonthData(analytics[currentMonthIdx] || null);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleTask = (taskId) => {
    const now = new Date();
    const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayId = dayMap[now.getDay()];
    const todayKey = getTodayDateKey();

    const updated = todayTasks.map(t =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setTodayTasks(updated);

    // Save instance and update consistency history in real-time
    updateDailyTaskInstance(todayKey, todayId, taskId);
    const completed = updated.filter(t => t.completed).length;
    const updatedHistory = recordDailyConsistency(todayKey, completed, updated.length);

    // Refresh monthly analytics
    const currentYear = now.getFullYear();
    const currentMonthIdx = now.getMonth();
    const analytics = calculateYearlyConsistency(updatedHistory, currentYear);
    setCurrentMonthData(analytics[currentMonthIdx] || null);
  };

  const completedCount = todayTasks.filter(t => t.completed).length;
  const totalCount = todayTasks.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Calculate Monday-based start offset for month heatmap (0 = Mon, 6 = Sun)
  const startOffset = currentMonthData
    ? (new Date(currentMonthData.year, currentMonthData.monthIndex, 1).getDay() + 6) % 7
    : 0;

  return (
    <div
      className="p-6 sm:p-7 rounded-3xl border shadow-xs transition-all flex flex-col space-y-6 relative overflow-hidden"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      {/* Subtle Ambient Background Accent */}
      <div className="absolute top-0 right-1/3 w-64 h-64 bg-blue-500/[0.03] dark:bg-blue-500/[0.06] rounded-full blur-3xl pointer-events-none" />

      {/* Unified Master Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 z-10" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-2xl border flex items-center justify-center shadow-2xs shrink-0"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <Clock size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-lg sm:text-xl tracking-tight">
                Daily Routine & Habit Hub
              </h2>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Today
              </span>
            </div>
            <p className="text-xs opacity-60 mt-0.5">
              Live class schedule checklist & monthly habit consistency matrix
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/timetable"
          className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-2xl border hover:bg-black/5 dark:hover:bg-white/10 transition-all shadow-2xs shrink-0 self-start sm:self-auto cursor-pointer"
          style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        >
          <span>Open Timetable</span>
          <ArrowRight size={13} />
        </Link>
      </div>

      {/* Two-Column Balanced Hero Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start z-10">
        {/* LEFT COLUMN: TODAY'S SCHEDULE & ROUTINE CHECKLIST (7 cols on Desktop) */}
        <div className="lg:col-span-7 space-y-3 flex flex-col">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider opacity-70">
                {todayName}'s Tasks
              </span>
              <span className="text-[11px] font-mono opacity-50 font-bold">
                ({completedCount}/{totalCount} Completed)
              </span>
            </div>
            <span className="text-xs font-mono font-extrabold">{percent}%</span>
          </div>

          {/* Progress Bar Strip */}
          <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${percent}%`, background: 'var(--text)' }}
            />
          </div>

          {/* Task List */}
          <div className="space-y-2 pt-1">
            {todayTasks.length === 0 ? (
              <div className="py-12 text-center text-xs opacity-50 space-y-1.5">
                <Clock size={26} className="mx-auto opacity-30 mb-1" />
                <p className="font-bold text-sm">No routines scheduled for today</p>
                <p className="text-xs opacity-70">Enjoy your rest day or configure classes in Timetable.</p>
              </div>
            ) : (
              todayTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleToggleTask(task.id)}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    task.completed
                      ? 'opacity-55 bg-black/[0.02] dark:bg-white/[0.02]'
                      : 'hover:scale-[1.008] hover:shadow-2xs'
                  }`}
                  style={{
                    background: task.completed ? 'var(--surface-muted)' : 'var(--surface)',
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
                        <CheckSquare size={17} />
                      ) : (
                        <Square size={17} className="opacity-40 hover:opacity-100" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h4 className={`text-xs sm:text-sm font-bold truncate ${task.completed ? 'line-through opacity-60' : ''}`}>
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
                    style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
                  >
                    {task.category.split(' ')[0]}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: COMPACT MONTHLY CONSISTENCY & HEATMAP (5 cols on Desktop) */}
        <div className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-l pt-5 lg:pt-0 lg:pl-6 flex flex-col" style={{ borderColor: 'var(--border)' }}>
          {currentMonthData && (
            <div className="space-y-3 w-full">
              {/* Header: Month & Streak Summary */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm sm:text-base tracking-tight">
                    {currentMonthData.monthName} {currentMonthData.year}
                  </h3>
                  <span
                    className="flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg border shadow-2xs"
                    style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                  >
                    <Flame size={12} className="text-amber-500" />
                    <span>{currentMonthData.maxStreak}d Streak</span>
                  </span>
                </div>

                <span className="text-xs font-mono font-extrabold">
                  {currentMonthData.consistencyRate}%
                </span>
              </div>

              {/* Calendar Matrix Card */}
              <div
                className="p-3.5 rounded-2xl border shadow-2xs space-y-2"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
              >
                {/* 7-Day Header (Mon to Sun) */}
                <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-bold font-mono opacity-50 pb-1 border-b" style={{ borderColor: 'var(--border)' }}>
                  {WEEKDAYS.map((wd, i) => (
                    <div key={wd} className={i >= 5 ? 'opacity-40' : ''}>
                      {wd}
                    </div>
                  ))}
                </div>

                {/* Day Tiles Matrix */}
                <div className="grid grid-cols-7 gap-1 pt-0.5">
                  {/* Empty Offset Padding */}
                  {Array.from({ length: startOffset }).map((_, idx) => (
                    <div key={`offset_${idx}`} className="w-full aspect-square rounded-lg opacity-0 pointer-events-none" />
                  ))}

                  {/* Days */}
                  {currentMonthData.days.map((d) => (
                    <div
                      key={d.dayNum}
                      title={`Day ${d.dayNum}: ${d.isCompleted ? 'Completed' : d.isPast ? 'Missed' : 'Upcoming'}`}
                      className={`w-full aspect-square rounded-lg flex items-center justify-center text-[10px] font-mono font-bold transition-all hover:scale-105 border ${
                        d.isToday
                          ? 'ring-2 ring-blue-500 font-extrabold shadow-xs'
                          : ''
                      }`}
                      style={{
                        background: d.isCompleted
                          ? 'var(--text)'
                          : d.isPartial
                          ? 'var(--surface)'
                          : 'var(--surface)',
                        borderColor: 'var(--border)',
                        color: d.isCompleted ? 'var(--bg)' : 'var(--text)',
                      }}
                    >
                      <span>{d.dayNum}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Quick Metric Bar */}
              <div className="flex items-center justify-between text-[11px] opacity-60 font-mono">
                <span>{currentMonthData.totalCompletedDays}/{currentMonthData.totalActiveDays || currentMonthData.days.length} Active Days</span>
                <span>{currentMonthData.totalTasksCompleted} Completed</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Unified Card Footer */}
      <div className="pt-3 border-t flex flex-col sm:flex-row items-center justify-between text-[11px] opacity-60 gap-2 z-10" style={{ borderColor: 'var(--border)' }}>
        <span>{totalCount} activities scheduled today • {currentMonthData?.totalTasksCompleted || 0} routines completed this month</span>
        <Link
          href="/dashboard/timetable"
          className="font-bold hover:underline opacity-80 hover:opacity-100 flex items-center gap-1"
        >
          <span>View 12-Month Breakdown</span>
          <ChevronRight size={12} />
        </Link>
      </div>
    </div>
  );
}
