'use client';

import React from 'react';
import Link from 'next/link';
import {
  Wallet,
  BookOpen,
  Clock,
  Image as ImageIcon,
  FileText,
  FolderOpen,
  FolderGit2,
  Users,
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';

const APPS = [
  {
    title: 'Budget',
    description: 'Expense logs, monthly limits, and cash flow analytics.',
    icon: Wallet,
    href: '/dashboard/finance/budget',
    tag: 'Daily Spend',
  },
  {
    title: 'Study Hub',
    description: 'Courses, interactive flashcards, and live code sandbox.',
    icon: BookOpen,
    href: '/dashboard/study',
    tag: 'Active Recall',
  },
  {
    title: 'GitHub Repos',
    description: 'Sync repositories, inspect code trees, and track commit streak.',
    icon: FolderGit2,
    href: '/dashboard/repos',
    tag: 'Code & Git',
  },
  {
    title: 'Timetable',
    description: 'Class routines, scheduled lectures, and attendance goals.',
    icon: Clock,
    href: '/dashboard/timetable',
    tag: 'Schedule',
  },
  {
    title: 'Google Photos',
    description: 'High-res photos gallery, albums, and image viewer.',
    icon: ImageIcon,
    href: '/dashboard/photos',
    tag: 'Library',
  },
  {
    title: 'Notes & Tasks',
    description: 'Pinned reminders, thoughts, and Google Keep launcher.',
    icon: FileText,
    href: '/dashboard/note',
    tag: 'Workspace',
  },
  {
    title: 'File Manager',
    description: 'Cloud drive documents, code files, and PDF previewer.',
    icon: FolderOpen,
    href: '/dashboard/files',
    tag: 'Storage',
  },
];

export default function QuickAppCards() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider opacity-60">
          Core Workspace Apps
        </h2>
        <span className="text-[11px] font-mono opacity-50">{APPS.length} Available</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {APPS.map((app, i) => {
          const Icon = app.icon;
          return (
            <Link
              key={i}
              href={app.href}
              className="group p-5 rounded-3xl border shadow-2xs transition-all hover:scale-[1.015] hover:shadow-xs flex flex-col justify-between space-y-3 cursor-pointer"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              <div className="flex items-center justify-between">
                <div
                  className="w-10 h-10 rounded-2xl border flex items-center justify-center group-hover:scale-105 transition-transform"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                >
                  <Icon size={18} />
                </div>
                <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity text-[11px] font-semibold">
                  <span>{app.tag}</span>
                  <ArrowUpRight size={13} />
                </div>
              </div>

              <div>
                <h3 className="font-bold text-sm group-hover:underline">{app.title}</h3>
                <p className="text-xs opacity-60 mt-1 line-clamp-2 leading-relaxed">
                  {app.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
