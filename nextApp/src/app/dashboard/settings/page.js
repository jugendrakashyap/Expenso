'use client';

import { useState } from 'react';
import PageHeader from '@/components/PageHeader';
import Navbar from './pages/Navbar';
import Profile from './pages/Profile';
import General from './pages/General';
import Security from './pages/Security';
import Notifications from './pages/Notifications';
import Billing from './pages/Billing';
import Integrations from './pages/Integrations';
import Support from './pages/Support';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <PageHeader title="Settings" />

      <div className="flex flex-col md:flex-row px-4 sm:px-6 md:px-8 gap-6 mt-6 max-w-6xl w-full">
        {/* Tab Sub-Nav */}
        <Navbar setActiveTab={setActiveTab} activeTab={activeTab} />

        {/* Tab Content */}
        <div className="flex-1 rounded-2xl border shadow-2xs p-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          {activeTab === 'profile' && <Profile />}
          {activeTab === 'general' && <General />}
          {activeTab === 'security' && <Security />}
          {activeTab === 'notifications' && <Notifications />}
          {activeTab === 'billing' && <Billing />}
          {activeTab === 'integrations' && <Integrations />}
          {activeTab === 'support' && <Support />}
        </div>
      </div>
    </div>
  );
};

export default Settings;
