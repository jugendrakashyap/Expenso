'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, ArrowRight, CheckCircle2, Flame, Play } from 'lucide-react';

export default function StudyOverviewCard() {
  const courses = [
    { title: 'Data Structures & Algorithms', progress: 40, topics: '2 of 5 modules' },
    { title: 'Full Stack & Next.js Framework', progress: 65, topics: '3 of 5 modules' },
    { title: 'Computer Networks & Protocols', progress: 25, topics: '1 of 4 modules' },
  ];

  return (
    <div
      className="p-6 sm:p-7 rounded-3xl border shadow-xs transition-all flex flex-col justify-between space-y-5 relative overflow-hidden h-full min-h-[350px]"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl border flex items-center justify-center shadow-2xs shrink-0"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            <BookOpen size={19} />
          </div>
          <div>
            <h3 className="font-extrabold text-base tracking-tight">Study Goals & Courses</h3>
            <p className="text-xs opacity-60 mt-0.5">Active curriculum syllabus</p>
          </div>
        </div>

        <Link
          href="/dashboard/study"
          className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl border hover:bg-black/5 dark:hover:bg-white/10 transition-all shadow-2xs shrink-0"
          style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
        >
          <span>Study Hub</span>
          <ArrowRight size={12} />
        </Link>
      </div>

      <div className="p-3.5 rounded-2xl border shadow-2xs space-y-3.5" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
        {courses.map((course, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold truncate max-w-[220px]">{course.title}</span>
              <span className="font-mono font-extrabold text-[11px] opacity-80">{course.progress}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${course.progress}%`, background: 'var(--text)' }}
              />
            </div>
            <div className="text-[10px] opacity-50 font-mono">{course.topics}</div>
          </div>
        ))}
      </div>

      <Link
        href="/dashboard/study"
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl border text-xs font-bold hover:bg-black/5 dark:hover:bg-white/10 transition-all shadow-2xs cursor-pointer"
        style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
      >
        <Play size={12} fill="currentColor" />
        <span>Continue Last Session</span>
      </Link>
    </div>
  );
}
