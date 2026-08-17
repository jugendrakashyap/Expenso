'use client';

import React, { useState } from 'react';
import { LayoutTemplate, Plus, Clock, MapPin, Edit2, Trash2, ShieldCheck, Sparkles, Save, History } from 'lucide-react';
import { WEEKDAYS } from '../constants';

export default function MasterTemplateView({
  masterTemplate,
  onSaveMasterTemplate,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteTemplateTask,
  onOpenVersionHistory,
}) {
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [changeNote, setChangeNote] = useState('');
  const [isSavedBanner, setIsSavedBanner] = useState(false);

  const dayTasks = masterTemplate[selectedDay] || [];
  const dayObj = WEEKDAYS.find(d => d.id === selectedDay) || WEEKDAYS[0];

  const handleSaveWithNote = () => {
    onSaveMasterTemplate(masterTemplate, changeNote || 'Master template updated');
    setIsSavedBanner(true);
    setTimeout(() => setIsSavedBanner(false), 4000);
    setChangeNote('');
  };

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 max-w-6xl mx-auto w-full space-y-6 select-none animate-in fade-in duration-300">
      {/* Banner */}
      <div
        className="p-6 rounded-3xl border shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
      >
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <LayoutTemplate size={20} />
            </span>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
                Master Weekly Template
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Common Timetable Template
              </h2>
            </div>
          </div>
          <p className="text-xs opacity-70 leading-relaxed">
            Editing this master template automatically updates <strong>all upcoming and future schedules</strong>. Previous historical days and their completion logs remain <strong>permanently locked and saved</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto flex-wrap">
          <button
            type="button"
            onClick={onOpenVersionHistory}
            className="px-3.5 py-2 rounded-2xl border text-xs font-bold hover:bg-black/5 dark:hover:bg-white/10 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <History size={14} />
            <span>Version History</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenAddModal(selectedDay, true)}
            className="px-4 py-2 rounded-2xl text-xs font-bold transition-all hover:opacity-90 shadow-xs flex items-center gap-1.5 cursor-pointer"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
          >
            <Plus size={14} />
            <span>Add to {dayObj.name}</span>
          </button>
        </div>
      </div>

      {isSavedBanner && (
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
          <ShieldCheck size={16} />
          <span>Master Template saved! Upcoming schedules have been updated and historical tasks are locked.</span>
        </div>
      )}

      {/* Weekday Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {WEEKDAYS.map((d) => {
          const isSel = selectedDay === d.id;
          const tasks = masterTemplate[d.id] || [];

          return (
            <button
              key={d.id}
              onClick={() => setSelectedDay(d.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                isSel ? 'shadow-2xs font-bold' : 'opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5'
              }`}
              style={{
                background: isSel ? 'var(--surface-muted)' : 'transparent',
                borderColor: isSel ? 'var(--border)' : 'transparent',
                color: 'var(--text)',
              }}
            >
              <span>{d.name}</span>
              <span className="text-[10px] font-mono opacity-60">({tasks.length})</span>
            </button>
          );
        })}
      </div>

      {/* Tasks in Selected Day Template */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">
            {dayObj.name} Template Tasks ({dayTasks.length})
          </h3>
          <span className="text-[11px] opacity-60">
            These classes recur every {dayObj.name}
          </span>
        </div>

        {dayTasks.length === 0 ? (
          <div
            className="p-12 rounded-3xl border text-center space-y-2 opacity-60"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <p className="text-xs font-bold">No tasks configured for {dayObj.name} in master template.</p>
            <button
              onClick={() => onOpenAddModal(selectedDay, true)}
              className="text-xs font-bold underline cursor-pointer"
            >
              + Add first class
            </button>
          </div>
        ) : (
          dayTasks.map((task) => (
            <div
              key={task.id}
              className="p-4 rounded-3xl border shadow-2xs flex items-center justify-between gap-4 transition-all hover:scale-[1.005]"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span
                    className="font-mono font-bold px-2 py-0.5 rounded-lg border text-[11px]"
                    style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                  >
                    {task.time}
                  </span>
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border"
                    style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                  >
                    {task.category}
                  </span>
                  {task.location && (
                    <span className="opacity-60 text-[11px]">📍 {task.location}</span>
                  )}
                </div>

                <h4 className="font-bold text-sm truncate">{task.title}</h4>
                {task.notes && <p className="text-xs opacity-60 truncate">{task.notes}</p>}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenEditModal(selectedDay, task, true)}
                  className="p-2 rounded-xl border opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  style={{ borderColor: 'var(--border)' }}
                  title="Edit template task"
                >
                  <Edit2 size={13} />
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteTemplateTask(selectedDay, task.id)}
                  className="p-2 rounded-xl border opacity-60 hover:opacity-100 hover:text-red-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  style={{ borderColor: 'var(--border)' }}
                  title="Delete from master template"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
