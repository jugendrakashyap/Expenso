'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import PageHeader from '@/components/PageHeader';
import OverviewHero from './components/overview/OverviewHero';
import OverviewStats from './components/overview/OverviewStats';
import QuickAppCards from './components/overview/QuickAppCards';
import BudgetOverviewCard from './components/overview/BudgetOverviewCard';
import StudyOverviewCard from './components/overview/StudyOverviewCard';
import ActivityFeedCard from './components/overview/ActivityFeedCard';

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
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/activity-logs`);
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

      <div className="p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Welcome & Quick Action Hero */}
        <OverviewHero userName={userName} />

        {/* Real-time Metric Cards */}
        <OverviewStats studyProgress={studyProgress} />

        {/* Main Grid Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column (2 Cols wide on Desktop) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick App Launcher Grid */}
            <QuickAppCards />

            {/* Split Summary: Budget & Study */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <BudgetOverviewCard />
              <StudyOverviewCard />
            </div>
          </div>

          {/* Right Column: Activity Feed */}
          <div className="space-y-6 lg:sticky lg:top-6">
            <ActivityFeedCard logs={activityLogs} />
          </div>
        </div>
      </div>
    </div>
  );
}
