'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Wallet,
  Users,
  BookOpen,
  Utensils,
  Book,
  Contact,
  LayoutDashboard,
  CheckCircle2
} from 'lucide-react';
import ExpensoLogo from '@/components/ExpensoLogo';

export default function Home() {
  const features = [
    {
      title: 'Budget & Expenses',
      description: 'Track daily spending, set category limits, and monitor your monthly financial habits.',
      icon: <Wallet className="w-5 h-5 text-neutral-800" />
    },
    {
      title: 'Money Split',
      description: 'Easily split group expenses with friends and roommates. Keep tabs on shared balances.',
      icon: <Users className="w-5 h-5 text-neutral-800" />
    },
    {
      title: 'Study Timetable',
      description: 'Manage class schedules, track course attendance, and organize academic routines.',
      icon: <BookOpen className="w-5 h-5 text-neutral-800" />
    },
    {
      title: 'Kitchen Inventory',
      description: 'Keep track of pantry ingredients, monitor stock levels, and avoid food waste.',
      icon: <Utensils className="w-5 h-5 text-neutral-800" />
    },
    {
      title: 'Notes & Tasks',
      description: 'Capture quick notes, reminders, and daily to-do lists in one distraction-free place.',
      icon: <Book className="w-5 h-5 text-neutral-800" />
    },
    {
      title: 'Contacts Directory',
      description: 'Store essential contact details for friends, peers, and important services.',
      icon: <Contact className="w-5 h-5 text-neutral-800" />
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
            <span>Simple personal life manager</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-neutral-900 leading-tight">
            Manage your daily life, <br />
            all in one simple place.
          </h1>

          <p className="mt-5 text-lg text-neutral-600 max-w-xl mx-auto leading-relaxed text-center">
            Expenso combines budget tracking, shared bill splitting, class timetables, and kitchen inventory into a single clean dashboard.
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

        {/* Minimal Dashboard Preview */}
        <section className="w-full max-w-5xl mx-auto px-6 pb-20 flex flex-col items-center">
          <div className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-2 sm:p-4 shadow-sm">
            <div className="bg-white rounded-lg border border-neutral-200 p-6">
              {/* Minimal Stats Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-neutral-100">
                <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200/70">
                  <div className="text-xs text-neutral-500 font-medium">Total Balance</div>
                  <div className="text-2xl font-bold text-neutral-900 mt-1">$4,850.00</div>
                </div>
                <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200/70">
                  <div className="text-xs text-neutral-500 font-medium">Monthly Spent</div>
                  <div className="text-2xl font-bold text-neutral-900 mt-1">$1,420.50</div>
                </div>
                <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200/70">
                  <div className="text-xs text-neutral-500 font-medium">Split Balance</div>
                  <div className="text-2xl font-bold text-neutral-900 mt-1">+$145.00</div>
                </div>
              </div>

              {/* Minimal Activity List */}
              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">
                  Recent Entries
                </div>
                <div className="divide-y divide-neutral-100 text-sm">
                  <div className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-neutral-800">Weekly Groceries</div>
                      <div className="text-xs text-neutral-400">Kitchen & Pantry</div>
                    </div>
                    <span className="font-semibold text-neutral-800">-$64.20</span>
                  </div>
                  <div className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-neutral-800">Dinner Bill Split</div>
                      <div className="text-xs text-neutral-400">Shared with Alex</div>
                    </div>
                    <span className="font-semibold text-neutral-800">+$28.50</span>
                  </div>
                  <div className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-neutral-800">Study Materials</div>
                      <div className="text-xs text-neutral-400">Academic Books</div>
                    </div>
                    <span className="font-semibold text-neutral-800">-$45.00</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full border-t border-neutral-200 bg-neutral-50/50 py-16 flex justify-center">
          <div className="max-w-5xl w-full px-6 flex flex-col items-center">
            <div className="text-center max-w-xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                Key Features
              </h2>
              <p className="text-sm text-neutral-600 mt-2">
                Everything you need to keep your budget, schedules, and daily tasks organized.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
              {features.map((feature, i) => (
                <div
                  key={i}
                  className="p-5 rounded-xl bg-white border border-neutral-200 hover:border-neutral-300 transition-colors flex flex-col"
                >
                  <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold text-neutral-900 mb-1">{feature.title}</h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Minimal Value Points */}
        <section className="w-full max-w-4xl mx-auto px-6 py-16 flex flex-col items-center">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center w-full">
            <div className="p-4 flex flex-col items-center">
              <CheckCircle2 className="w-5 h-5 text-neutral-700 mb-2" />
              <div className="font-semibold text-sm text-neutral-900">Simple & Clean</div>
              <div className="text-xs text-neutral-500 mt-1">No complicated setup or clutter.</div>
            </div>
            <div className="p-4 flex flex-col items-center">
              <CheckCircle2 className="w-5 h-5 text-neutral-700 mb-2" />
              <div className="font-semibold text-sm text-neutral-900">All-in-One</div>
              <div className="text-xs text-neutral-500 mt-1">Finances, study, pantry, and notes together.</div>
            </div>
            <div className="p-4 flex flex-col items-center">
              <CheckCircle2 className="w-5 h-5 text-neutral-700 mb-2" />
              <div className="font-semibold text-sm text-neutral-900">Free to Use</div>
              <div className="text-xs text-neutral-500 mt-1">Full access to all personal modules.</div>
            </div>
          </div>
        </section>

        {/* Minimal Bottom CTA */}
        <section className="w-full border-t border-neutral-200 bg-neutral-100/70 py-16 text-center flex justify-center">
          <div className="max-w-xl w-full px-6 flex flex-col items-center">
            <h2 className="text-2xl font-bold text-neutral-900">Get started with Expenso</h2>
            <p className="text-sm text-neutral-600 mt-2 mb-6 text-center">
              Start tracking your expenses and daily schedule in seconds.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors"
            >
              Sign up for free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full border-t border-neutral-200 bg-white py-8 text-xs text-neutral-500 flex justify-center">
        <div className="max-w-6xl w-full px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ExpensoLogo size={20} />
            <span className="font-semibold text-neutral-800">Expenso</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-neutral-900 transition-colors">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-neutral-900 transition-colors">
              Sign up
            </Link>
            <Link href="/dashboard" className="hover:text-neutral-900 transition-colors">
              Dashboard
            </Link>
          </div>
          <p>&copy; {new Date().getFullYear()} Expenso.</p>
        </div>
      </footer>
    </div>
  );
}