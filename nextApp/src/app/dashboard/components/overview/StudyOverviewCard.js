'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, ArrowRight, CheckCircle2, Flame } from 'lucide-react';

export default function StudyOverviewCard() {
  const courses = [
    { title: 'Data Structures & Algorithms', progress: 40, topics: '2 of 5 completed' },
    { title: 'Full Stack & Next.js', progress: 60, topics: '3 of 5 completed' },
    { title: 'System Design & Distributed Systems', progress: 20, topics: '1 of 5 completed' },
  ];

  return (
    <div
      className="p-6 rounded-3xl border shadow-2xs space-y-5 flex flex-col justify-between"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
            <BookOpen size={16} />
          </div>
          <div>
            <h3 className="font-bold text-sm">Study Goals & Progress</h3>
            <p className="text-[11px] opacity-60">Active courses syllabus</p>
          </div>
        </div>

        <Link
          href="/dashboard/study"
          className="text-xs font-semibold flex items-center gap-1 hover:underline opacity-80 hover:opacity-100"
        >
          <span>Open Hub</span>
          <ArrowRight size={12} />
        </Link>
      </div>

      <div className="space-y-3.5">
        {courses.map((course, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold truncate max-w-[200px]">{course.title}</span>
              <span className="font-mono font-bold text-[11px] opacity-70">{course.progress}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${course.progress}%`, background: 'var(--text)' }}
              />
            </div>
            <div className="text-[11px] opacity-50">{course.topics}</div>
          </div>
        ))}
      </div>

      <Link
        href="/dashboard/study"
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl border text-xs font-bold hover:bg-black/5 dark:hover:bg-white/10 transition-colors shadow-2xs"
        style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
      >
        <span>Continue Last Session</span>
        <ArrowRight size={13} />
      </Link>
    </div>
  );
}
