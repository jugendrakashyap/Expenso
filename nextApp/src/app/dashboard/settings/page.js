'use client';
import { useState } from 'react';

import PageHeader from '@/components/PageHeader';
import Navbar from './pages/Navbar';
import General from './pages/General';
import Profile from './pages/Profile';
import Security from './pages/Security';
import Notifications from './pages/Notifications';
import Billing from './pages/Billing';
import Integrations from './pages/Integrations';
import Support from './pages/Support';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');

  return (
    <div className="min-h-screen">
      {/* header */}
      <PageHeader title="Settings" />

      <div className="flex px-6 gap-6 mt-6">
        {/* Tab nav */}
        <Navbar setActiveTab={setActiveTab} activeTab={activeTab} />

        {/* Content */}
        <div className="flex-1 rounded-xl border shadow-sm p-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          {activeTab === 'general' && <General />}
          {activeTab === 'profile' && <Profile />}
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
