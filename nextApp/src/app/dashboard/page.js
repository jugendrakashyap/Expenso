'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import axios from 'axios';
import PageHeader from '../../components/PageHeader';
import { 
  TrendingUp, 
  BookOpen, 
  Wallet, 
  ChefHat, 
  Clock, 
  FileText, 
  ArrowRight,
  Activity,
  Users,
  Calendar,
  Target,
  BarChart3,
  CheckCircle2
} from 'lucide-react';

export default function Dashboard() {
  const { data: session } = useSession();
  const [activityLogs, setActivityLogs] = useState([]);
  const userName = session?.user?.name?.split(' ')[0] || 'there';

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/activity-logs`);
      if (res.data?.success) {
        setActivityLogs(res.data.data);
      }
    } catch (e) {
      console.error("Failed to fetch logs", e);
    }
  };

  const quickStats = [
    { label: 'Monthly Budget', value: '$2,450', trend: '+12% from last month', icon: Wallet, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Study Hours', value: '34h', trend: '+5h this week', icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Tasks Done', value: '28', trend: '82% completion rate', icon: Clock, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  const upcomingGoals = [
    { title: 'Complete React Course', progress: 75, color: 'bg-blue-500', deadline: 'Next Week' },
    { title: 'Save $500 for Emergency Fund', progress: 40, color: 'bg-emerald-500', deadline: 'This Month' },
    { title: 'Read 2 Books', progress: 50, color: 'bg-purple-500', deadline: 'In 14 days' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-50/30 dark:bg-neutral-950/30">
      <PageHeader title="Dashboard" />

      <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {quickStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="bg-white dark:bg-neutral-900 p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                    <Icon size={24} />
                  </div>
                  <TrendingUp size={20} className="text-gray-300 dark:text-neutral-700" />
                </div>
                <div>
                  <h3 className="text-3xl font-bold mb-1">{stat.value}</h3>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.label}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">{stat.trend}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* New Features Section */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Daily Motivation Card (Compact) */}
            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
              <div className="relative z-10 flex-1 pr-4">
                <p className="text-lg md:text-xl font-medium leading-tight mb-2">
                  "The only way to do great work is to love what you do."
                </p>
                <p className="text-sm font-medium opacity-80">— Steve Jobs</p>
              </div>
              <div className="hidden md:flex relative z-10 w-12 h-12 bg-white/20 rounded-full items-center justify-center backdrop-blur-sm shrink-0">
                <BookOpen size={24} className="text-white" />
              </div>
              {/* Decorative Elements */}
              <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3" />
            </div>

            {/* New Widgets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Current Focus Widget */}
              <div className="bg-white dark:bg-neutral-900 rounded-3xl p-6 border border-black/5 dark:border-white/5 shadow-sm group hover:shadow-md transition-shadow">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <Target className="text-rose-500" size={20} />
                    <h3 className="font-bold text-lg">Current Focus</h3>
                  </div>
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                  </span>
                </div>
                <div className="text-center pb-2">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">In Progress</p>
                  <h4 className="text-xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-orange-500">
                    Advanced React Patterns
                  </h4>
                  <div className="flex items-center justify-center gap-2 text-sm font-medium">
                    <Clock size={16} className="text-gray-400" />
                    <span>01:45:20</span>
                  </div>
                </div>
              </div>

              {/* Weekly Spending Mini-Chart */}
              <div className="bg-white dark:bg-neutral-900 rounded-3xl p-6 border border-black/5 dark:border-white/5 shadow-sm group hover:shadow-md transition-shadow">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="text-emerald-500" size={20} />
                    <h3 className="font-bold text-lg">Spending</h3>
                  </div>
                  <span className="text-xs font-bold bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-md">This Week</span>
                </div>
                
                {/* CSS Bar Chart */}
                <div className="flex items-end justify-between h-24 gap-2 px-2 mt-2">
                  {[40, 70, 30, 90, 50, 20, 60].map((height, i) => (
                    <div key={i} className="w-full relative group/bar flex flex-col items-center">
                      <div 
                        className="w-full bg-emerald-500/20 hover:bg-emerald-500 rounded-t-sm transition-colors cursor-pointer"
                        style={{ height: `${height}%` }}
                      />
                      <span className="text-[10px] mt-2 text-gray-400">
                        {['M','T','W','T','F','S','S'][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Upcoming Goals */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <TrendingUp className="text-blue-500" /> Upcoming Goals
                </h2>
              </div>
              
              <div className="bg-white dark:bg-neutral-900 rounded-3xl border border-black/5 dark:border-white/5 p-6 space-y-6 shadow-sm">
                {upcomingGoals.map((goal, idx) => (
                  <div key={idx} className="space-y-2 group">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-bold text-base">{goal.title}</span>
                      <span className="text-gray-500 font-medium bg-gray-100 dark:bg-neutral-800 px-2 py-1 rounded-md">{goal.deadline}</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${goal.color} rounded-full transition-all duration-1000 ease-out group-hover:brightness-110`} 
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-400 font-medium text-right">
                      {goal.progress}% Completed
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Activity Logs Sidebar */}
          <div className="space-y-6 sticky top-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Activity className="text-blue-500" /> Recent Activity
              </h2>
            </div>
            
            <div className="bg-white dark:bg-neutral-900 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm p-6 max-h-[calc(100vh-12rem)] min-h-[400px] overflow-y-auto custom-scrollbar">
              {activityLogs.length > 0 ? (
                <div className="space-y-6">
                  {activityLogs.map((log) => (
                    <div key={log._id || Math.random()} className="relative pl-6 group">
                      <div className="absolute left-0 top-1.5 w-2 h-2 rounded-full bg-blue-500 ring-4 ring-blue-500/20" />
                      <div className="absolute left-[3px] top-4 bottom-[-16px] w-[2px] bg-gray-100 dark:bg-neutral-800 group-last:hidden" />
                      
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-semibold text-sm">{log.action}</p>
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 dark:bg-neutral-800 px-2 py-0.5 rounded-md text-gray-500">
                            {log.module}
                          </span>
                        </div>
                        {log.description && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-1">
                            {log.description}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 font-medium flex items-center gap-1">
                          <Clock size={12} /> {new Date(log.date || log.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center h-48 text-gray-500 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-neutral-800 flex items-center justify-center">
                    <Activity size={24} className="text-gray-400" />
                  </div>
                  <p className="text-sm">No recent activity found.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
