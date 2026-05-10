'use client';
import Link from 'next/link';
import { ArrowRight, Wallet, Users, BookOpen, Utensils, Book, Contact, LayoutDashboard } from 'lucide-react';
import ExpensoLogo from '@/components/ExpensoLogo';

export default function Home() {
  const features = [
    {
      title: 'Budget Management',
      description: 'Track your income and expenses. Set category limits and visualize spending trends.',
      icon: <Wallet className="w-6 h-6 text-emerald-500" />,
      color: 'bg-emerald-500/10 border-emerald-500/20'
    },
    {
      title: 'Money Split',
      description: 'Easily split bills with friends and roommates. Track who owes whom and settle up fast.',
      icon: <Users className="w-6 h-6 text-blue-500" />,
      color: 'bg-blue-500/10 border-blue-500/20'
    },
    {
      title: 'Study Planner',
      description: 'Organize your college timetable, track attendance, and monitor your academic progress.',
      icon: <BookOpen className="w-6 h-6 text-purple-500" />,
      color: 'bg-purple-500/10 border-purple-500/20'
    },
    {
      title: 'Kitchen Inventory',
      description: 'Manage your kitchen items, keep track of availability, and discover recipes based on ingredients.',
      icon: <Utensils className="w-6 h-6 text-orange-500" />,
      color: 'bg-orange-500/10 border-orange-500/20'
    },
    {
      title: 'Notes',
      description: 'Jot down quick thoughts, ideas, or to-dos in a distraction-free digital notebook.',
      icon: <Book className="w-6 h-6 text-yellow-500" />,
      color: 'bg-yellow-500/10 border-yellow-500/20'
    },
    {
      title: 'Contacts',
      description: 'Store and organize all your important contacts securely in one central hub.',
      icon: <Contact className="w-6 h-6 text-pink-500" />,
      color: 'bg-pink-500/10 border-pink-500/20'
    }
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-blue-500/30 flex flex-col w-full font-sans">
      
      {/* Navigation */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between sticky top-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <ExpensoLogo size={32} />
          <span className="text-xl font-bold tracking-tight">Expenso</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
            Login
          </Link>
          <Link href="/signup" className="text-sm font-medium bg-white text-black px-4 py-2 rounded-full hover:bg-gray-200 transition-colors">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 pt-24 pb-16 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/20 rounded-full blur-[120px] -z-10 opacity-50" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[100px] -z-10" />

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-blue-400 mb-8 backdrop-blur-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          Your All-in-One Life Manager
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">
          Manage your expenses, <br className="hidden md:block" />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            simplify your life.
          </span>
        </h1>

        <p className="text-lg md:text-xl text-gray-400 max-w-2xl mb-10 leading-relaxed">
          Expenso is the ultimate dashboard to track your budget, split bills, organize your college timetable, manage your kitchen, and keep your notes all in one place.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link href="/dashboard" className="group flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_-10px_rgba(37,99,235,0.5)]">
            Go to Dashboard
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href="/login" className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 px-8 py-4 rounded-full text-lg font-medium transition-colors">
            <LayoutDashboard className="w-5 h-5 opacity-70" />
            Sign In
          </Link>
        </div>

        {/* Mockup / Dashboard Preview */}
        <div className="mt-20 w-full max-w-6xl rounded-2xl border border-white/10 bg-black/40 p-2 md:p-4 backdrop-blur-xl shadow-2xl relative">
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent z-10 rounded-2xl pointer-events-none" />
          <div className="aspect-[16/9] w-full rounded-xl bg-[#111] border border-white/5 overflow-hidden flex flex-col">
            <div className="h-10 border-b border-white/5 flex items-center px-4 gap-2 bg-white/5">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            <div className="flex-1 p-6 flex gap-6 opacity-80">
              <div className="w-64 hidden md:flex flex-col gap-4 border-r border-white/5 pr-6">
                {Array(6).fill(0).map((_, i) => <div key={i} className="h-8 rounded bg-white/5 w-full" />)}
              </div>
              <div className="flex-1 flex flex-col gap-6">
                <div className="flex gap-4">
                  <div className="flex-1 h-32 rounded-xl bg-gradient-to-br from-emerald-500/20 to-transparent border border-emerald-500/20" />
                  <div className="flex-1 h-32 rounded-xl bg-gradient-to-br from-red-500/20 to-transparent border border-red-500/20" />
                  <div className="flex-1 h-32 rounded-xl bg-gradient-to-br from-blue-500/20 to-transparent border border-blue-500/20" />
                </div>
                <div className="flex-1 rounded-xl bg-white/5 border border-white/5" />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="w-full max-w-7xl mx-auto px-6 py-24 border-t border-white/5 mt-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need in one app</h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">Stop jumping between 5 different apps. Expenso brings your finances, schedule, and personal organization under a single roof.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <div key={i} className={`p-6 rounded-2xl border bg-[#111] hover:bg-[#161616] transition-colors ${feature.color.split(' ')[1]} shadow-sm`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${feature.color.split(' ')[0]} border ${feature.color.split(' ')[1]}`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600/10" />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-4xl font-bold mb-6">Ready to organize your life?</h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">Join today and start managing your budget, classes, and tasks seamlessly.</p>
          <Link href="/signup" className="inline-flex items-center gap-2 bg-white text-black px-8 py-4 rounded-full text-lg font-bold transition-transform hover:scale-105 active:scale-95 shadow-xl">
            Get Started for Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-10 text-center text-gray-500 text-sm bg-[#050505]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
             <ExpensoLogo size={24} />
             <span className="font-semibold text-gray-300">Expenso</span>
          </Link>
          <p>&copy; {new Date().getFullYear()} Expenso. Built for better living.</p>
          <div className="flex gap-4">
            <Link href="/login" className="hover:text-white transition-colors">Login</Link>
            <Link href="/signup" className="hover:text-white transition-colors">Sign up</Link>
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}