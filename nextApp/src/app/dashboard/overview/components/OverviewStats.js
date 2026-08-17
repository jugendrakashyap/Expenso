'use client';

import React from 'react';
import {
  Wallet,
  BookOpen,
  FileText,
  Clock,
  TrendingUp,
  CheckCircle2,
  Calendar
} from 'lucide-react';

export default function OverviewStats({
  budgetSpent = '₹12,450',
  budgetLimit = '₹50,000',
  studyProgress = '65%',
  notesCount = 8,
  activeRoutines = 4,
}) {
  const stats = [
    {
      title: 'Monthly Budget Spend',
      value: budgetSpent,
      subtext: `of ${budgetLimit} limit`,
      icon: Wallet,
      tag: 'Finance',
    },
    {
      title: 'Study Syllabus Progress',
      value: studyProgress,
      subtext: 'across 3 active courses',
      icon: BookOpen,
      tag: 'Learning',
    },
    {
      title: 'Notes & Tasks',
      value: `${notesCount} Notes`,
      subtext: 'synced with Google Keep',
      icon: FileText,
      tag: 'Productivity',
    },
    {
      title: 'Today Schedule',
      value: `${activeRoutines} Classes`,
      subtext: 'timetable on track',
      icon: Clock,
      tag: 'Schedule',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div
            key={i}
            className="p-5 rounded-3xl border shadow-2xs flex flex-col justify-between space-y-3 transition-all hover:scale-[1.01]"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            <div className="flex items-center justify-between">
              <div
                className="p-2.5 rounded-2xl border"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
              >
                <Icon size={18} />
              </div>
              <span
                className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              >
                {stat.tag}
              </span>
            </div>

            <div>
              <p className="text-2xl font-extrabold tracking-tight">{stat.value}</p>
              <h3 className="text-xs font-semibold opacity-70 mt-0.5">{stat.title}</h3>
              <p className="text-[11px] opacity-50 mt-1">{stat.subtext}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
