'use client';
import { useState } from 'react';
import {
  Calendar,
  Clock,
  CalendarDays,
  CalendarRange,
  Plus,
  MoreVertical,
  CheckCircle2,
  Circle,
  TrendingUp,
  Award
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';

const TABS = [
  { id: 'daily', label: 'Daily', icon: Clock },
  { id: 'weekly', label: 'Weekly', icon: CalendarDays },
  { id: 'monthly', label: 'Monthly', icon: Calendar },
  { id: 'yearly', label: 'Yearly', icon: CalendarRange },
];

// Placeholder Data
const dailyTasks = [
  { id: 1, time: '08:00 AM', title: 'Morning Workout & Meditate', category: 'Health', completed: true },
  { id: 2, time: '09:30 AM', title: 'Team Standup Meeting', category: 'Work', completed: true },
  { id: 3, time: '11:00 AM', title: 'Deep Work: Project Architecture', category: 'Work', completed: false },
  { id: 4, time: '01:00 PM', title: 'Lunch & Walk', category: 'Personal', completed: false },
  { id: 5, time: '02:30 PM', title: 'Client Presentation', category: 'Work', completed: false },
  { id: 6, time: '05:00 PM', title: 'Inbox Zero & Planning', category: 'Productivity', completed: false },
  { id: 7, time: '07:30 PM', title: 'Read 20 pages', category: 'Growth', completed: false },
];

const weeklyGoals = [
  { day: 'Mon', tasks: ['Sprint Planning', 'Gym', 'Groceries'] },
  { day: 'Tue', tasks: ['Client Call', 'Code Review', 'Yoga'] },
  { day: 'Wed', tasks: ['Mid-week Sync', 'Design Review', 'Running'] },
  { day: 'Thu', tasks: ['Deep Work', 'Marketing Sync', 'Gym'] },
  { day: 'Fri', tasks: ['Deploy', 'Weekly Wrap-up', 'Movie Night'] },
  { day: 'Sat', tasks: ['Hiking', 'Family Dinner', 'Relax'] },
  { day: 'Sun', tasks: ['Meal Prep', 'Next Week Planning', 'Read'] },
];

const monthlyEvents = [
  { date: '4th', title: 'Monthly Review', type: 'Work' },
  { date: '12th', title: 'Mom\'s Birthday', type: 'Personal' },
  { date: '15th', title: 'Tax Filing Deadline', type: 'Finance' },
  { date: '22nd', title: 'Dentist Appointment', type: 'Health' },
  { date: '28th', title: 'Team Outing', type: 'Social' },
];

const yearlyQuarters = [
  {
    q: 'Q1',
    months: 'Jan - Mar',
    focus: 'Product Launch & Health Routine',
    goals: ['Launch MVP', 'Run 5k', 'Read 5 books']
  },
  {
    q: 'Q2',
    months: 'Apr - Jun',
    focus: 'Growth & Skill Building',
    goals: ['Learn Next.js', 'Reach 1k users', 'Save $5k']
  },
  {
    q: 'Q3',
    months: 'Jul - Sep',
    focus: 'Travel & Networking',
    goals: ['Trip to Japan', 'Attend 2 conferences', 'Start a blog']
  },
  {
    q: 'Q4',
    months: 'Oct - Dec',
    focus: 'Reflection & Scaling',
    goals: ['Double Revenue', 'Complete Cert', 'Plan Next Year']
  },
];

export default function TimetablePage() {
  const [activeTab, setActiveTab] = useState('daily');
  const [tasks, setTasks] = useState(dailyTasks);

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Work': return 'bg-blue-500/10 text-blue-500 dark:bg-blue-400/10 dark:text-blue-400 border-blue-500/20';
      case 'Health': return 'bg-emerald-500/10 text-emerald-500 dark:bg-emerald-400/10 dark:text-emerald-400 border-emerald-500/20';
      case 'Personal': return 'bg-purple-500/10 text-purple-500 dark:bg-purple-400/10 dark:text-purple-400 border-purple-500/20';
      case 'Productivity': return 'bg-orange-500/10 text-orange-500 dark:bg-orange-400/10 dark:text-orange-400 border-orange-500/20';
      case 'Growth': return 'bg-rose-500/10 text-rose-500 dark:bg-rose-400/10 dark:text-rose-400 border-rose-500/20';
      default: return 'bg-gray-500/10 text-gray-500 dark:bg-gray-400/10 dark:text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <PageHeader title="Timetable" />

      <div className="p-6 w-full">
        {/* Tabs */}
        <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-8 p-1 bg-black/5 dark:bg-white/5 rounded-2xl w-fit">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${isActive
                  ? 'bg-white dark:bg-neutral-800 text-black dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
              >
                <Icon size={18} className={isActive ? "text-blue-500" : ""} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="bg-white/50 dark:bg-neutral-900/50 backdrop-blur-xl border border-black/5 dark:border-white/5 rounded-3xl p-6 md:p-8 shadow-sm">

          {/* DAILY VIEW */}
          {activeTab === 'daily' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Clock className="text-blue-500" /> Today's Schedule
                </h2>
                <span className="text-sm font-medium px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full">
                  {tasks.filter(t => t.completed).length} / {tasks.length} Done
                </span>
              </div>

              <div className="relative border-l-2 border-black/5 dark:border-white/10 ml-3 md:ml-4 space-y-8">
                {tasks.map((task) => (
                  <div key={task.id} className="relative pl-6 md:pl-8 group">
                    {/* Timeline Dot */}
                    <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white dark:border-neutral-900 ${task.completed ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-neutral-700'} transition-colors duration-300`} />

                    <div className="flex flex-col md:flex-row md:items-center gap-4 bg-white dark:bg-neutral-800/80 p-4 rounded-2xl border border-black/5 dark:border-white/5 shadow-sm hover:shadow-md transition-all group-hover:-translate-y-1">

                      <div className="w-24 shrink-0 text-sm font-semibold text-gray-500 dark:text-gray-400">
                        {task.time}
                      </div>

                      <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h3 className={`font-medium text-lg transition-colors ${task.completed ? 'text-gray-400 dark:text-gray-500 line-through' : ''}`}>
                            {task.title}
                          </h3>
                          <div className="mt-2 flex gap-2">
                            <span className={`text-xs px-2.5 py-1 rounded-md border font-medium ${getCategoryColor(task.category)}`}>
                              {task.category}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-auto">
                          <button
                            onClick={() => toggleTask(task.id)}
                            className={`p-2 rounded-xl transition-colors ${task.completed ? 'text-emerald-500 hover:bg-emerald-500/10' : 'text-gray-400 hover:text-emerald-500 hover:bg-emerald-500/10'}`}
                          >
                            {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                          </button>
                          <button className="p-2 text-gray-400 hover:text-black dark:hover:text-white rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                            <MoreVertical size={20} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WEEKLY VIEW */}
          {activeTab === 'weekly' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <CalendarDays className="text-purple-500" /> Weekly Overview
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {weeklyGoals.map((day, idx) => (
                  <div key={day.day} className={`bg-white dark:bg-neutral-800/80 p-5 rounded-2xl border border-black/5 dark:border-white/5 hover:border-purple-500/30 transition-colors ${idx === 6 ? 'md:col-span-2 lg:col-span-1' : ''}`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-lg">{day.day}</h3>
                      {idx === 0 && <span className="text-xs bg-purple-500/10 text-purple-500 px-2 py-1 rounded-md font-medium">Today</span>}
                    </div>
                    <ul className="space-y-3">
                      {day.tasks.map((task, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MONTHLY VIEW */}
          {activeTab === 'monthly' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Calendar className="text-emerald-500" /> Key Monthly Events
                </h2>
              </div>

              <div className="grid gap-4">
                {monthlyEvents.map((event, i) => (
                  <div key={i} className="flex items-center gap-4 bg-white dark:bg-neutral-800/80 p-4 rounded-2xl border border-black/5 dark:border-white/5 hover:scale-[1.01] transition-transform">
                    <div className="w-16 h-16 shrink-0 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl flex flex-col items-center justify-center font-bold">
                      <span className="text-lg leading-none">{event.date.replace(/[^0-9]/g, '')}</span>
                      <span className="text-xs font-medium uppercase opacity-80">{event.date.replace(/[0-9]/g, '')}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{event.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{event.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* YEARLY VIEW */}
          {activeTab === 'yearly' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <CalendarRange className="text-orange-500" /> Yearly Masterplan
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {yearlyQuarters.map((quarter, i) => (
                  <div key={quarter.q} className="bg-gradient-to-br from-white to-gray-50 dark:from-neutral-800/80 dark:to-neutral-900 p-6 rounded-3xl border border-black/5 dark:border-white/5 relative overflow-hidden group">
                    {/* Decorative number */}
                    <div className="absolute -right-4 -bottom-4 text-[120px] font-black text-black/5 dark:text-white/5 leading-none select-none group-hover:scale-110 transition-transform duration-500">
                      {quarter.q}
                    </div>

                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-2xl font-bold">{quarter.q}</h3>
                          <p className="text-orange-500 font-medium text-sm">{quarter.months}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
                          <TrendingUp size={20} />
                        </div>
                      </div>

                      <div className="mb-6">
                        <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">Main Focus</h4>
                        <p className="font-medium">{quarter.focus}</p>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1">
                          <Award size={16} /> Key Goals
                        </h4>
                        <ul className="space-y-2">
                          {quarter.goals.map((goal, idx) => (
                            <li key={idx} className="flex items-center gap-2 text-sm">
                              <CheckCircle2 size={16} className="text-orange-500/70" />
                              <span>{goal}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
