'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { GitCommit, GitPullRequest, ArrowUpRight, Flame, Github, RefreshCw, FolderGit2, Calendar } from 'lucide-react';

export default function GithubActivityCard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const fetchActivity = async () => {
    setLoading(true);
    setError(null);

    const savedUsername = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_username') : null;
    const savedToken = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_token') : null;

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/activity`, { headers });
      
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setLoading(false);
        return;
      }
    } catch (e) {
      console.warn("Expenso backend unavailable, attempting direct GitHub API fallback...", e.message);
    }

    // Direct Client Fallback to api.github.com
    if (savedUsername) {
      try {
        const ghHeaders = { Accept: 'application/vnd.github+json' };
        if (savedToken) ghHeaders.Authorization = `Bearer ${savedToken}`;
        
        let ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(savedUsername)}/events/public?per_page=100`, { headers: ghHeaders });
        if (!ghRes.ok && savedToken) {
          ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(savedUsername)}/events/public?per_page=100`, {
            headers: { Accept: 'application/vnd.github+json' }
          });
        }
        if (ghRes.ok) {
          const events = await ghRes.json();
          const activityList = Array.isArray(events) ? events.map(ev => ({
            id: ev.id,
            type: ev.type,
            repo: ev.repo?.name,
            created_at: ev.created_at,
            payload: {
              commits: ev.payload?.commits ? ev.payload.commits.map(c => ({ sha: c.sha?.slice(0, 7), message: c.message })) : [],
              action: ev.payload?.action,
            }
          })) : [];

          // Compute Streak Stats for Current Month
          const commitCountsByDate = {};
          let totalCommits = 0;
          let lastActiveDate = null;
          let lastActiveRepo = null;

          if (Array.isArray(events)) {
            events.forEach(ev => {
              if (ev.created_at) {
                const dateStr = ev.created_at.split('T')[0];
                let count = 1;
                if (ev.type === 'PushEvent') {
                  count = ev.payload?.commits?.length || ev.payload?.size || ev.payload?.distinct_size || 1;
                }
                commitCountsByDate[dateStr] = (commitCountsByDate[dateStr] || 0) + count;
                totalCommits += count;
                if (!lastActiveDate) {
                  lastActiveDate = dateStr;
                  lastActiveRepo = ev.repo?.name;
                }
              }
            });
          }

          // If token is available, scan user's repositories (including private repos like Learning)
          if (savedToken) {
            try {
              const reposRes = await fetch('https://api.github.com/user/repos?sort=pushed&per_page=20&visibility=all', { headers: ghHeaders });
              if (reposRes.ok) {
                const repos = await reposRes.json();
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

                for (const repo of repos.slice(0, 10)) {
                  if (repo.pushed_at) {
                    const dateStr = repo.pushed_at.split('T')[0];
                    if (new Date(repo.pushed_at) >= thirtyDaysAgo) {
                      if (!commitCountsByDate[dateStr]) {
                        commitCountsByDate[dateStr] = 1;
                        totalCommits += 1;
                      }
                    }
                    if (!lastActiveDate || new Date(dateStr) >= new Date(lastActiveDate)) {
                      lastActiveDate = dateStr;
                      lastActiveRepo = repo.name;
                    }
                  }
                }
              }
            } catch (repoErr) {}
          }

          const now = new Date();
          const currentYear = now.getFullYear();
          const currentMonth = now.getMonth();
          const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
          const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
          const todayDateNumber = now.getDate();
          const todayStr = now.toISOString().split("T")[0];

          let thisMonthCommits = 0;
          let thisMonthActiveDays = 0;
          const currentMonthDays = [];

          for (let day = 1; day <= daysInCurrentMonth; day++) {
            const d = new Date(Date.UTC(currentYear, currentMonth, day));
            const dateStr = d.toISOString().split("T")[0];
            const count = commitCountsByDate[dateStr] || 0;
            let level = 0;
            if (count >= 6) level = 4;
            else if (count >= 4) level = 3;
            else if (count >= 2) level = 2;
            else if (count >= 1) level = 1;

            if (count > 0) {
              thisMonthCommits += count;
              thisMonthActiveDays += 1;
            }

            currentMonthDays.push({
              dayNumber: day,
              date: dateStr,
              dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
              count,
              level,
              isToday: day === todayDateNumber,
            });
          }

          const uniqueDates = Object.keys(commitCountsByDate).sort();
          let currentStreak = 0;
          let longestStreak = 0;
          let tempStreak = 0;

          if (uniqueDates.length > 0) {
            const yesterday = new Date(now);
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            let checkDate = new Date(now);
            if (!commitCountsByDate[todayStr] && !commitCountsByDate[yesterdayStr]) {
              currentStreak = 0;
            } else {
              if (!commitCountsByDate[todayStr]) checkDate = yesterday;
              while (true) {
                const dStr = checkDate.toISOString().split('T')[0];
                if (commitCountsByDate[dStr] > 0) {
                  currentStreak++;
                  checkDate.setDate(checkDate.getDate() - 1);
                } else break;
              }
            }

            let prevDate = null;
            uniqueDates.forEach(dateStr => {
              const curDate = new Date(dateStr);
              if (!prevDate) tempStreak = 1;
              else {
                const diffDays = Math.round((curDate - prevDate) / (1000 * 60 * 60 * 24));
                if (diffDays === 1) tempStreak++;
                else tempStreak = 1;
              }
              prevDate = curDate;
              if (tempStreak > longestStreak) longestStreak = tempStreak;
            });
          }

          setData({
            username: savedUsername,
            activity: activityList,
            currentStreak,
            longestStreak: Math.max(longestStreak, currentStreak),
            totalCommits,
            thisMonthCommits,
            thisMonthActiveDays,
            monthName,
            daysInCurrentMonth,
            currentMonthDays,
          });
          setLoading(false);
          return;
        }
      } catch (err) {
        console.error("Direct GitHub API fallback failed:", err);
      }
    }

    setError('Configure GitHub Username to view activity');
    setLoading(false);
  };

  useEffect(() => {
    fetchActivity();
  }, []);

  return (
    <div
      className="p-5 rounded-3xl border shadow-2xs flex flex-col justify-between space-y-4"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-2xl border flex items-center justify-center"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <Github size={18} />
          </div>
          <div>
            <h3 className="font-bold text-sm leading-tight flex items-center gap-1.5">
              GitHub Coding Pulse
            </h3>
            <p className="text-[11px] opacity-60">
              {data?.username ? `@${data.username}` : 'Repository & Commit Tracker'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={fetchActivity}
            disabled={loading}
            className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors opacity-70 hover:opacity-100 cursor-pointer"
            title="Refresh GitHub data"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <Link
            href="/dashboard/repos"
            className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors opacity-70 hover:opacity-100 flex items-center gap-1 text-xs font-medium"
            title="Open Repos Hub"
          >
            <span>Hub</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>

      {/* Content State */}
      {loading ? (
        <div className="py-6 flex flex-col items-center justify-center space-y-2 opacity-50">
          <RefreshCw size={20} className="animate-spin" />
          <span className="text-xs">Fetching GitHub activity...</span>
        </div>
      ) : error ? (
        <div className="p-4 rounded-2xl border flex flex-col items-center text-center space-y-2" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
          <FolderGit2 size={24} className="opacity-40" />
          <p className="text-xs opacity-70">{error}</p>
          <Link
            href="/dashboard/repos"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border shadow-2xs hover:opacity-90 transition-opacity"
            style={{ background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            Connect GitHub User
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* Streak & Current Month Stats Row */}
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-2xl border flex flex-col items-center text-center justify-center" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                <Flame size={16} className="animate-pulse" />
                <span>{data?.currentStreak || 0}d</span>
              </div>
              <span className="text-[10px] uppercase font-semibold opacity-60 mt-0.5">Active Streak</span>
            </div>

            <div className="p-2.5 rounded-2xl border flex flex-col items-center text-center justify-center" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-1 text-purple-400 font-bold text-sm">
                <Calendar size={14} />
                <span>{data?.thisMonthActiveDays || 0}d</span>
              </div>
              <span className="text-[10px] uppercase font-semibold opacity-60 mt-0.5">Active This Month</span>
            </div>

            <div className="p-2.5 rounded-2xl border flex flex-col items-center text-center justify-center" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-1 text-emerald-400 font-bold text-sm">
                <GitCommit size={15} />
                <span>{data?.thisMonthCommits ?? data?.totalCommits ?? 0}</span>
              </div>
              <span className="text-[10px] uppercase font-semibold opacity-60 mt-0.5">This Month</span>
            </div>
          </div>

          {/* Current Month Calendar Heatmap */}
          <div className="p-3 rounded-2xl border space-y-2" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between text-[10px] font-semibold opacity-70 uppercase tracking-wider">
              <span>{data?.monthName || 'Current Month Streak'}</span>
              <span className="text-emerald-400 font-mono">{data?.thisMonthCommits || 0} Commits</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 pt-0.5">
              {data?.currentMonthDays ? (
                data.currentMonthDays.map((day) => {
                  const levelColors = [
                    'bg-black/10 dark:bg-white/10 border-transparent text-opacity-50', // level 0
                    'bg-emerald-500/30 border-emerald-500/40 text-emerald-300 font-bold', // level 1
                    'bg-emerald-500/50 border-emerald-500/60 text-emerald-200 font-bold', // level 2
                    'bg-emerald-500/75 border-emerald-400 text-white font-bold', // level 3
                    'bg-emerald-500 border-emerald-300 text-white font-extrabold shadow-xs', // level 4
                  ];
                  return (
                    <div
                      key={day.dayNumber}
                      className={`h-8 rounded-lg border flex flex-col items-center justify-center font-mono p-0.5 transition-transform hover:scale-110 cursor-pointer ${levelColors[day.level]} ${
                        day.isToday ? 'ring-2 ring-purple-500 font-extrabold' : ''
                      }`}
                      title={`${day.date} (${day.dayName}): ${day.count} commit(s)`}
                    >
                      <span className="text-[7.5px] font-semibold tracking-tighter opacity-70 uppercase leading-none">
                        {day.dayName ? day.dayName.slice(0, 3) : ''}
                      </span>
                      <span className="text-[11px] font-extrabold leading-tight tracking-tight mt-0.5">
                        {day.dayNumber}
                      </span>
                    </div>
                  );
                })
              ) : (
                Array.from({ length: 30 }).map((_, i) => (
                  <div key={i} className="h-7 rounded-lg bg-black/10 dark:bg-white/10" />
                ))
              )}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
            {data?.activity && data.activity.length > 0 ? (
              data.activity.slice(0, 3).map((act) => (
                <div
                  key={act.id}
                  className="p-2 rounded-xl border flex items-start justify-between gap-2 text-xs"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                >
                  <div className="min-w-0 flex items-start gap-2">
                    {act.type === 'PushEvent' ? (
                      <GitCommit size={13} className="mt-0.5 shrink-0 text-emerald-500" />
                    ) : act.type === 'PullRequestEvent' ? (
                      <GitPullRequest size={13} className="mt-0.5 shrink-0 text-purple-500" />
                    ) : (
                      <Github size={13} className="mt-0.5 shrink-0 opacity-60" />
                    )}
                    <div className="min-w-0">
                      <span className="font-semibold block truncate text-[11px]">{act.repo}</span>
                      <p className="opacity-60 text-[10px] truncate">
                        {act.payload?.commits?.[0]?.message || act.type.replace('Event', '')}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono opacity-50 shrink-0">
                    {act.created_at ? new Date(act.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs opacity-50 text-center py-2">No recent GitHub activity found.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
