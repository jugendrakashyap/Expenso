'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import PageHeader from '@/components/PageHeader';
import OverviewStats from './overview/components/OverviewStats';
import QuickAppCards from './overview/components/QuickAppCards';
import TimetableConsistencyCard from './overview/components/TimetableConsistencyCard';
import BudgetOverviewCard from './overview/components/BudgetOverviewCard';
import StudyOverviewCard from './overview/components/StudyOverviewCard';
import ActivityFeedCard from './overview/components/ActivityFeedCard';
import GithubActivityCard from './overview/components/GithubActivityCard';

export default function OverviewPage() {
  const { data: session } = useSession();
  const [userName, setUserName] = useState('there');
  const [activityLogs, setActivityLogs] = useState([]);
  const [studyProgress, setStudyProgress] = useState('50%');

  useEffect(() => {
    // 1. Get user name
    if (session?.user?.name) {
      setUserName(session.user.name.split(' ')[0]);
    } else {
      try {
        const profile = localStorage.getItem('expenso_user_profile');
        if (profile) {
          const parsed = JSON.parse(profile);
          if (parsed.name) setUserName(parsed.name.split(' ')[0]);
        }
      } catch (e) {}
    }

    // 2. Fetch Study Progress
    try {
      const studyData = localStorage.getItem('expenso_study_data');
      if (studyData) {
        const subjects = JSON.parse(studyData);
        if (Array.isArray(subjects) && subjects.length > 0) {
          let totalChapters = 0;
          let completedChapters = 0;
          subjects.forEach(s => {
            (s.chapters || []).forEach(c => {
              totalChapters++;
              if (c.completed) completedChapters++;
            });
          });
          if (totalChapters > 0) {
            setStudyProgress(`${Math.round((completedChapters / totalChapters) * 100)}%`);
          }
        }
      }
    } catch (e) {}

    // 3. Fetch Activity Logs
    const fetchLogs = async () => {
      try {
        const token = session?.appToken || session?.accessToken || localStorage.getItem('token');
        if (!token) return;
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/activity-logs`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.success && Array.isArray(res.data.data)) {
          setActivityLogs(res.data.data);
        }
      } catch (e) {}
    };

    fetchLogs();
  }, [session]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto" style={{ background: 'var(--bg)' }}>
      <PageHeader title="Overview" />

      <div className="p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* PRIORITY 1: COMBINED ROUTINE & CONSISTENCY COMMAND HUB */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider opacity-60">
              Today's Focus & Routine
            </h2>
            <span className="text-[11px] font-mono opacity-50">Priority #1</span>
          </div>

          {/* Unified Hero Command Hub Card */}
          <TimetableConsistencyCard />
        </section>

        {/* PRIORITY 2: ACADEMICS & FINANCIAL MANAGEMENT */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider opacity-60">
              Academics & Financial Progress
            </h2>
            <span className="text-[11px] font-mono opacity-50">Priority #2</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Study Hub Syllabus Goals */}
            <StudyOverviewCard />

            {/* Weekly Spending & Monthly Budget Limit */}
            <BudgetOverviewCard />
          </div>
        </section>

        {/* PRIORITY 3: KPI METRICS STRIP */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider opacity-60">
              Key Metrics & Summary
            </h2>
            <span className="text-[11px] font-mono opacity-50">Metrics</span>
          </div>

          <OverviewStats studyProgress={studyProgress} />
        </section>

        {/* PRIORITY 4: WORKSPACE APPS & ACTIVITY LOGS */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Quick App Launcher Grid (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <QuickAppCards />
          </div>

          {/* Live Activity Timeline & GitHub Pulse (1 col) */}
          <div className="lg:col-span-1 space-y-6">
            <GithubActivityCard />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider opacity-60">
                  System Activity
                </h2>
                <span className="text-[11px] opacity-50">Logs</span>
              </div>
              <ActivityFeedCard logs={activityLogs} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
