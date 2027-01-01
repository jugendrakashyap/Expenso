'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Plus,
  Wallet,
  FileText,
  BookOpen,
  Calendar,
  ArrowRight
} from 'lucide-react';

export default function OverviewHero({ userName }) {
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div
      className="rounded-3xl p-6 sm:p-8 border shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      <div className="space-y-2 z-10">
        <div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border shadow-2xs"
          style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
        >
          <Sparkles size={13} />
          <span>{currentDate}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Welcome back, {userName}!
        </h1>
        <p className="text-xs sm:text-sm opacity-70 max-w-xl leading-relaxed">
          Here is your centralized command center for budget tracking, study goals, timetable routines, notes, and cloud storage.
        </p>
      </div>

      {/* Action shortcuts */}
      <div className="flex items-center gap-2.5 flex-wrap z-10">
        <Link
          href="/dashboard/finance/budget"
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all hover:opacity-90 shadow-xs cursor-pointer"
          style={{ background: 'var(--text)', color: 'var(--bg)' }}
        >
          <Plus size={14} />
          <span>Add Expense</span>
        </Link>

        <Link
          href="/dashboard/study"
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shadow-2xs"
          style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        >
          <BookOpen size={14} />
          <span>Start Study</span>
        </Link>

        <Link
          href="/dashboard/note"
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shadow-2xs"
          style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        >
          <FileText size={14} />
          <span>Quick Note</span>
        </Link>
      </div>
    </div>
  );
}
