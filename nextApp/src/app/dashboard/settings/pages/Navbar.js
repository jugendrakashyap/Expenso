'use client';

import React from 'react';
import {
  User,
  Settings,
  ShieldCheck,
  Bell,
  CreditCard,
  Layers,
  HelpCircle
} from 'lucide-react';

const tabs = [
  { id: 'profile', name: 'Profile', icon: User },
  { id: 'general', name: 'General', icon: Settings },
  { id: 'security', name: 'Security', icon: ShieldCheck },
  { id: 'notifications', name: 'Notifications', icon: Bell },
  { id: 'billing', name: 'Billing & Plans', icon: CreditCard },
  { id: 'integrations', name: 'Integrations', icon: Layers },
  { id: 'support', name: 'Help & Support', icon: HelpCircle },
];

export default function Navbar({ setActiveTab, activeTab }) {
  return (
    <div className="w-56 shrink-0 rounded-2xl border shadow-xs p-2 h-fit" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs text-left rounded-xl mb-1 transition-all cursor-pointer ${
              isActive ? 'font-bold shadow-xs' : 'hover:bg-black/5 dark:hover:bg-white/5 opacity-80 hover:opacity-100'
            }`}
            style={
              isActive
                ? { background: 'var(--text)', color: 'var(--bg)' }
                : { color: 'var(--text)' }
            }
          >
            <Icon size={16} className="shrink-0" />
            <span className="truncate">{tab.name}</span>
          </button>
        );
      })}
    </div>
  );
}
