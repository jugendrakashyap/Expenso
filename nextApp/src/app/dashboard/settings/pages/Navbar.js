import React from 'react'

const tabs = [
  { id: 'general', name: 'General', icon: '⚙️' },
  { id: 'profile', name: 'Profile', icon: '👤' },
  { id: 'security', name: 'Security', icon: '🔒' },
  { id: 'notifications', name: 'Notifications', icon: '🔔' },
  { id: 'billing', name: 'Billing & Plans', icon: '💳' },
  { id: 'integrations', name: 'Integrations', icon: '🔌' },
  { id: 'support', name: 'Help & Support', icon: '❓' },
];

export default function Navbar({setActiveTab, activeTab}) {
  return (
    <div className="w-56 shrink-0 rounded-xl border shadow-sm p-2" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="w-full flex items-center px-3 py-2.5 text-sm text-left rounded-lg mb-0.5 transition-colors"
              style={{
                background: activeTab === tab.id ? 'rgba(37,99,235,0.1)' : 'transparent',
                color: activeTab === tab.id ? '#2563eb' : 'var(--text)',
                fontWeight: activeTab === tab.id ? 600 : 400,
                borderLeft: activeTab === tab.id ? '3px solid #2563eb' : '3px solid transparent',
              }}
            >
              <span className="mr-2">{tab.icon}</span>{tab.name}
            </button>
          ))}
        </div>
  )
}
