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
  Clock,
  ArrowRight,
  Activity,
  Target,
  BarChart3,
  CheckCircle2,
  Sparkles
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
    {
      label: 'Total Balance',
      value: '$4,850.00',
      trend: '+$320.00 this month',
      icon: Wallet
    },
    {
      label: 'Monthly Spend',
      value: '$1,420.50',
      trend: '68% of budget used',
      icon: TrendingUp
    },
    {
      label: 'Completed Tasks',
      value: '28 / 34',
      trend: '82% completion rate',
      icon: CheckCircle2
    }
  ];

  const upcomingGoals = [
    { title: 'Complete Semester Project', progress: 75, deadline: 'Next Week' },
    { title: 'Save $500 for Emergency Fund', progress: 40, deadline: 'This Month' },
    { title: 'Finish 2 Course Modules', progress: 50, deadline: 'In 14 days' }
  ];

  const cardStyle = {
    background: 'var(--surface)',
    borderColor: 'var(--border)',
    color: 'var(--text)'
  };

  const mutedBgStyle = {
    background: 'var(--surface-muted)',
    color: 'var(--text)'
  };

  return (
    <div className="flex-1 flex flex-col h-full transition-colors" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <PageHeader title="Dashboard" />

      <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Welcome / Quick Banner */}
        <div
          className="rounded-2xl p-6 border shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors"
          style={cardStyle}
        >
          <div>
            <div
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-xs font-medium mb-2"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--text)' }} />
              <span>Personal Life Overview</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
              Welcome back, {userName}!
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              Here is your daily snapshot across expenses, schedule, and tasks.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/budget"
              className="px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-80 transition"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              + Add Transaction
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
          {quickStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl border shadow-xs transition-all group"
                style={cardStyle}
              >
                <div className="flex justify-between items-start mb-4">
                  <div
                    className="p-2.5 rounded-xl group-hover:scale-105 transition-transform"
                    style={mutedBgStyle}
                  >
                    <Icon size={20} />
                  </div>
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    Monthly
                  </span>
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-1" style={{ color: 'var(--text)' }}>
                    {stat.value}
                  </h3>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    {stat.label}
                  </p>
                  <p className="text-xs mt-2 font-medium" style={{ color: 'var(--text)' }}>
                    {stat.trend}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Grid Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left / Middle Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Widgets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Current Focus Widget */}
              <div className="rounded-2xl p-6 border shadow-xs" style={cardStyle}>
                <div className="flex justify-between items-center mb-5">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg" style={mutedBgStyle}>
                      <Target size={18} />
                    </div>
                    <h3 className="font-bold text-base" style={{ color: 'var(--text)' }}>Current Focus</h3>
                  </div>
                  <span
                    className="text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
                  >
                    Active
                  </span>
                </div>
                <div className="pb-2">
                  <p className="text-xs uppercase tracking-wider font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                    In Progress
                  </p>
                  <h4 className="text-lg font-bold mb-3" style={{ color: 'var(--text)' }}>
                    Advanced Study & Review
                  </h4>
                  <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    <Clock size={14} />
                    <span>01:45:20 elapsed today</span>
                  </div>
                </div>
              </div>

              {/* Weekly Spending Mini-Chart */}
              <div className="rounded-2xl p-6 border shadow-xs" style={cardStyle}>
                <div className="flex justify-between items-center mb-5">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg" style={mutedBgStyle}>
                      <BarChart3 size={18} />
                    </div>
                    <h3 className="font-bold text-base" style={{ color: 'var(--text)' }}>Spending Overview</h3>
                  </div>
                  <span
                    className="text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
                  >
                    7 Days
                  </span>
                </div>

                {/* Minimal CSS Bar Chart */}
                <div className="flex items-end justify-between h-20 gap-2 px-1 mt-2">
                  {[40, 70, 30, 90, 50, 20, 60].map((height, i) => (
                    <div key={i} className="w-full relative flex flex-col items-center">
                      <div
                        className="w-full rounded-t-sm transition-colors cursor-pointer"
                        style={{
                          height: `${height}%`,
                          background: 'var(--border)'
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--text)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--border)')}
                      />
                      <span className="text-[10px] mt-2 font-medium" style={{ color: 'var(--text-muted)' }}>
                        {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Upcoming Goals */}
            <div className="rounded-2xl border p-6 shadow-xs" style={cardStyle}>
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-base flex items-center gap-2" style={{ color: 'var(--text)' }}>
                  <TrendingUp size={18} style={{ color: 'var(--text-muted)' }} />
                  Upcoming Goals
                </h3>
                <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>3 active</span>
              </div>

              <div className="space-y-5">
                {upcomingGoals.map((goal, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-semibold" style={{ color: 'var(--text)' }}>{goal.title}</span>
                      <span
                        className="text-xs font-medium px-2 py-0.5 rounded"
                        style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
                      >
                        {goal.deadline}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'var(--surface-muted)' }}>
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{
                          width: `${goal.progress}%`,
                          background: 'var(--text)'
                        }}
                      />
                    </div>
                    <div className="text-[11px] font-medium text-right" style={{ color: 'var(--text-muted)' }}>
                      {goal.progress}% Completed
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Activity Logs */}
          <div className="rounded-2xl border p-6 shadow-xs sticky top-6" style={cardStyle}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-base flex items-center gap-2" style={{ color: 'var(--text)' }}>
                <Activity size={18} style={{ color: 'var(--text-muted)' }} />
                Recent Activity
              </h3>
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Live Feed</span>
            </div>

            <div className="max-h-[calc(100vh-14rem)] min-h-[350px] overflow-y-auto pr-1">
              {activityLogs.length > 0 ? (
                <div className="space-y-5">
                  {activityLogs.map((log) => (
                    <div key={log._id || Math.random()} className="relative pl-5 group">
                      <div className="absolute left-0 top-1.5 w-2 h-2 rounded-full" style={{ background: 'var(--text)' }} />
                      <div className="absolute left-[3px] top-4 bottom-[-16px] w-[1px] group-last:hidden" style={{ background: 'var(--border)' }} />

                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-semibold text-xs" style={{ color: 'var(--text)' }}>{log.action}</p>
                          <span
                            className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded"
                            style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
                          >
                            {log.module}
                          </span>
                        </div>
                        {log.description && (
                          <p className="text-xs leading-relaxed mb-1" style={{ color: 'var(--text-muted)' }}>
                            {log.description}
                          </p>
                        )}
                        <p className="text-[11px] font-medium flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                          <Clock size={11} /> {new Date(log.date || log.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center h-48 space-y-2" style={{ color: 'var(--text-muted)' }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={mutedBgStyle}>
                    <Activity size={20} />
                  </div>
                  <p className="text-xs font-medium">No recent activity logged yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
