'use client';

import React from 'react';
import { Plus, Timer, BookOpen, Sparkles } from 'lucide-react';

export default function StudyHeaderActions({
  activeTab,
  setActiveTab,
  onOpenAddModal,
  onTogglePomodoro,
  pomodoroActive,
  pomodoroTimeLeft,
}) {
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
      {/* Pomodoro Focus Launcher */}
      <button
        type="button"
        onClick={onTogglePomodoro}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
          pomodoroActive
            ? 'bg-black/10 dark:bg-white/15 border-neutral-400 dark:border-neutral-600 font-bold'
            : 'hover:bg-black/5 dark:hover:bg-white/10'
        }`}
        style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        title="Pomodoro Focus Timer"
      >
        <Timer size={14} className={pomodoroActive ? 'animate-spin' : ''} />
        <span>{pomodoroActive ? `Focus: ${formatTime(pomodoroTimeLeft)}` : 'Focus Timer'}</span>
      </button>

      {/* Mode Switcher Tabs */}
      <div
        className="flex items-center p-0.5 rounded-xl border shadow-2xs"
        style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('workspace')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'workspace'
              ? 'shadow-xs font-bold'
              : 'opacity-70 hover:opacity-100'
          }`}
          style={
            activeTab === 'workspace'
              ? { background: 'var(--surface)', color: 'var(--text)', borderColor: 'var(--border)' }
              : { color: 'var(--text)' }
          }
        >
          <BookOpen size={13} />
          <span className="hidden sm:inline">Workspace</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('flashcards')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'flashcards'
              ? 'shadow-xs font-bold'
              : 'opacity-70 hover:opacity-100'
          }`}
          style={
            activeTab === 'flashcards'
              ? { background: 'var(--surface)', color: 'var(--text)', borderColor: 'var(--border)' }
              : { color: 'var(--text)' }
          }
        >
          <Sparkles size={13} />
          <span>Flashcards</span>
        </button>
      </div>

      {/* Add Subject / Course Button */}
      <button
        type="button"
        onClick={onOpenAddModal}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all hover:opacity-90 shadow-xs cursor-pointer"
        style={{ background: 'var(--text)', color: 'var(--bg)' }}
      >
        <Plus size={14} />
        <span>New Course</span>
      </button>
    </div>
  );
}
