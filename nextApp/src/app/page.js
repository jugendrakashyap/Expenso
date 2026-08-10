'use client';

import Link from 'next/link';
import {
  Wallet,
  BookOpen,
  Calendar,
  Image as ImageIcon,
  FileText,
  FolderOpen,
  Users,
  ArrowRight,
  LayoutDashboard
} from 'lucide-react';
import ExpensoLogo from '../components/ExpensoLogo';

export default function LandingPage() {
  const features = [
    {
      title: 'Budget & Expenses',
      description: 'Track daily expenses, monthly budget limits, and analyze your personal cash flow with analytics.',
      icon: <Wallet className="w-5 h-5 text-neutral-800" />
    },
    {
      title: 'Study & Timetable',
      description: 'Manage class schedules, track academic routines, course logs, and personal study goals.',
      icon: <BookOpen className="w-5 h-5 text-neutral-800" />
    },
    {
      title: 'Google Photos Gallery',
      description: 'Browse, preview, and download your Google Photos and albums directly inside your workspace.',
      icon: <ImageIcon className="w-5 h-5 text-neutral-800" />
    },
    {
      title: 'Notes & Keep',
      description: 'Capture quick thoughts, pin important reminders, and launch Google Keep in one distraction-free place.',
      icon: <FileText className="w-5 h-5 text-neutral-800" />
    },
    {
      title: 'File Manager & Drive',
      description: 'Browse, organize, edit code files, preview PDFs, and manage your cloud drive storage.',
      icon: <FolderOpen className="w-5 h-5 text-neutral-800" />
    },
    {
      title: 'Contacts Directory',
      description: 'Store essential contact details, phone numbers, and emails for peers and friends.',
      icon: <Users className="w-5 h-5 text-neutral-800" />
    }
  ];

  return (
    <div className="min-h-screen w-full bg-white text-neutral-900 flex flex-col items-center font-sans selection:bg-neutral-900 selection:text-white">
      {/* Navigation */}
      <header className="w-full border-b border-neutral-200 bg-white sticky top-0 z-50 flex justify-center">
        <div className="max-w-6xl w-full px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <ExpensoLogo size={28} />
            <span className="font-bold text-lg tracking-tight text-neutral-900">Expenso</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="text-sm font-medium bg-neutral-900 text-white px-4 py-2 rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      {/* Hero & Main Content */}
      <main className="w-full flex-1 flex flex-col items-center">
        {/* Hero Section */}
        <section className="w-full max-w-4xl mx-auto px-6 pt-20 pb-16 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-xs font-medium text-neutral-700 mb-6">
            <span>Simple personal workspace & finance manager</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-neutral-900 leading-tight">
            Manage your daily life, <br />
            all in one simple place.
          </h1>

          <p className="mt-5 text-lg text-neutral-600 max-w-xl mx-auto leading-relaxed text-center">
            Expenso combines budget tracking, Google Photos, notes, academic timetables, and cloud files into a single clean dashboard.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-300 px-6 py-3 rounded-lg text-sm font-medium transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 text-neutral-500" />
              Sign in
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="w-full max-w-5xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              Everything you need, nothing you don't.
            </h2>
            <p className="text-neutral-500 text-sm mt-2">
              Clean, lightweight tools tailored for your daily personal workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="p-6 rounded-xl border border-neutral-200 bg-white hover:border-neutral-400 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold text-base text-neutral-900">{feature.title}</h3>
                  <p className="text-neutral-600 text-sm mt-2 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full border-t border-neutral-200 py-8 mt-auto flex justify-center">
        <div className="max-w-6xl w-full px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div className="flex items-center gap-2">
            <ExpensoLogo size={18} />
            <span>Expenso © {new Date().getFullYear()}</span>
          </div>
          <p>Built with simplicity and focus.</p>
        </div>
      </footer>
    </div>
  );
}