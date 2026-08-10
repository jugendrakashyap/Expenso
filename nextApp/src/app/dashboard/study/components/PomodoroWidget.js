'use client';

import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  X,
  CheckCircle2,
  Coffee,
  Flame
} from 'lucide-react';

export default function PomodoroWidget({
  isOpen,
  onClose,
  secondsLeft,
  isActive,
  onToggleTimer,
  onResetTimer,
  mode,
  onSetMode,
  completedSessions
}) {
  if (!isOpen) return null;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const totalTime = mode === 'focus' ? 25 * 60 : 5 * 60;
  const progressPercent = Math.round(((totalTime - secondsLeft) / totalTime) * 100);

  return (
    <div
      className="fixed bottom-6 right-6 z-50 w-80 rounded-3xl border shadow-2xl p-5 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-200"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
            {mode === 'focus' ? <Flame size={16} /> : <Coffee size={16} />}
          </div>
          <span className="text-xs font-bold capitalize">
            {mode === 'focus' ? 'Focus Session (25m)' : 'Short Break (5m)'}
          </span>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded-lg opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
        >
          <X size={15} />
        </button>
      </div>

      {/* Mode Buttons */}
      <div
        className="grid grid-cols-2 p-1 rounded-2xl border text-xs font-semibold"
        style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
      >
        <button
          type="button"
          onClick={() => onSetMode('focus')}
          className={`py-1.5 rounded-xl text-center transition-all cursor-pointer ${
            mode === 'focus' ? 'shadow-xs font-bold' : 'opacity-60 hover:opacity-100'
          }`}
          style={mode === 'focus' ? { background: 'var(--surface)', color: 'var(--text)' } : {}}
        >
          Focus (25m)
        </button>
        <button
          type="button"
          onClick={() => onSetMode('break')}
          className={`py-1.5 rounded-xl text-center transition-all cursor-pointer ${
            mode === 'break' ? 'shadow-xs font-bold' : 'opacity-60 hover:opacity-100'
          }`}
          style={mode === 'break' ? { background: 'var(--surface)', color: 'var(--text)' } : {}}
        >
          Break (5m)
        </button>
      </div>

      {/* Timer Display */}
      <div className="text-center py-2 space-y-1">
        <div className="text-4xl font-extrabold font-mono tracking-tight">
          {timeString}
        </div>
        <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden mt-3">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%`, background: 'var(--text)' }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onResetTimer}
          className="p-2.5 rounded-2xl border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          style={{ borderColor: 'var(--border)' }}
          title="Reset timer"
        >
          <RotateCcw size={16} />
        </button>

        <button
          type="button"
          onClick={onToggleTimer}
          className="flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold transition-all hover:opacity-90 shadow-md cursor-pointer"
          style={{
            background: 'var(--text)',
            color: 'var(--bg)',
          }}
        >
          {isActive ? (
            <>
              <Pause size={14} className="fill-current" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play size={14} className="fill-current" />
              <span>Start Focus</span>
            </>
          )}
        </button>
      </div>

      {/* Session Counter */}
      <div className="text-center text-[11px] opacity-60 border-t pt-2 flex items-center justify-center gap-1.5" style={{ borderColor: 'var(--border)' }}>
        <CheckCircle2 size={12} />
        <span>{completedSessions} focus session{completedSessions === 1 ? '' : 's'} completed today</span>
      </div>
    </div>
  );
}
