'use client';
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../../../redux/themeSlice';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import { removeToken } from '../../lib/auth';

const tabs = [
  { id: 'general', name: 'General', icon: '⚙️' },
  { id: 'profile', name: 'Profile', icon: '👤' },
  { id: 'security', name: 'Security', icon: '🔒' },
  { id: 'roles', name: 'Roles & Permissions', icon: '👥' },
  { id: 'api', name: 'API Keys', icon: '🔑' },
  { id: 'notifications', name: 'Notifications', icon: '🔔' },
];

const Settings = () => {
  const mode = useSelector((state) => state.theme.mode);
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('general');
  const router = useRouter();

  const handleLogout = async () => {
    removeToken();
    await signOut({ redirect: false });
    router.replace('/login');
  };

  const inputCls = { background: 'var(--input-bg)', color: 'var(--text)', borderColor: 'var(--border)' };
  const cardStyle = { background: 'var(--surface-muted)', borderColor: 'var(--border)' };

  const Toggle = ({ checked, onChange }) => (
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
      <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
    </label>
  );

  const Input = ({ type = 'text', ...props }) => (
    <input
      type={type}
      className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
      style={inputCls}
      {...props}
    />
  );

  return (
    <div className="min-h-screen">
      {/* header */}
      <PageHeader title="Settings" />
      <div className="flex px-6 gap-6 mt-6">
        {/* Tab nav */}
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

        {/* Content */}
        <div className="flex-1 rounded-xl border shadow-sm p-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>

          {activeTab === 'general' && (
            <div>
              <h2 className="text-xl font-semibold mb-5">General Settings</h2>
              <div className="flex items-center justify-between p-4 border rounded-lg mb-3" style={cardStyle}>
                <h3 className="font-medium">Dark Mode</h3>
                <div className="flex items-center gap-3">
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{mode === 'dark' ? 'On' : 'Off'}</span>
                  <Toggle checked={mode === 'dark'} onChange={() => dispatch(toggleTheme())} />
                </div>
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg" style={{ ...cardStyle, borderColor: '#fca5a5' }}>
                <div>
                  <h3 className="font-medium text-red-500">Logout</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Sign out from your account</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition-colors"
                >
                  <span>⎋</span> Logout
                </button>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div>
              <h2 className="text-xl font-semibold mb-5">Profile</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Name</label>
                  <Input defaultValue="Jugendra Kashyap" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Phone</label>
                  <div className="flex">
                    <span className="border border-r-0 rounded-l-lg px-3 py-2 text-sm" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}>+91</span>
                    <input type="number" disabled className="flex-1 border rounded-r-lg px-3 py-2 text-sm opacity-60" style={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Email</label>
                  <input type="email" disabled className="w-full border rounded-lg px-3 py-2 text-sm opacity-60" style={inputCls} />
                </div>
                <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">Save Changes</button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div>
              <h2 className="text-xl font-semibold mb-5">Security</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg" style={cardStyle}>
                  <div>
                    <h3 className="font-medium">Two-Factor Authentication</h3>
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Require TFA for admin access</p>
                  </div>
                  <Toggle checked={true} onChange={() => {}} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Session Timeout (minutes)</label>
                  <Input type="number" defaultValue="30" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Change Password</label>
                  <div className="flex flex-col gap-3 p-4 border rounded-lg" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex gap-3">
                      <Input type="password" placeholder="Current Password" />
                      <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 text-white rounded-lg text-sm transition-colors whitespace-nowrap">Verify</button>
                    </div>
                    <div className="flex gap-3 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                      <input type="password" disabled placeholder="New Password" className="flex-1 border rounded-lg px-3 py-2 text-sm opacity-50" style={inputCls} />
                      <input type="password" disabled placeholder="Confirm Password" className="flex-1 border rounded-lg px-3 py-2 text-sm opacity-50" style={inputCls} />
                      <button disabled className="bg-blue-600 opacity-40 px-4 py-2 text-white rounded-lg text-sm whitespace-nowrap">Save</button>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-medium mb-2">Action Logs</h3>
                  <div className="border rounded-lg p-4 max-h-40 overflow-y-auto text-sm space-y-1" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                    <p>2024-01-15 10:30 — Admin logged in</p>
                    <p>2024-01-15 10:25 — User blocked</p>
                    <p>2024-01-15 10:20 — Payment approved: ₹2,450</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'roles' && (
            <div>
              <h2 className="text-xl font-semibold mb-5">Roles & Permissions</h2>
              <div className="space-y-4">
                {['Super Admin', 'Admin'].map(role => (
                  <div key={role} className="border rounded-lg p-4" style={cardStyle}>
                    <h3 className="font-medium mb-3">{role}</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {['Dashboard', 'Users', 'Rides', 'Payments', 'Reports', 'Settings'].map(perm => (
                        <label key={perm} className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" className="accent-blue-600" defaultChecked={role === 'Super Admin' || ['Dashboard', 'Users', 'Rides', 'Payments'].includes(perm)} />
                          {perm}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div>
              <h2 className="text-xl font-semibold mb-5">API Keys</h2>
              <div className="space-y-4">
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">Generate New Key</button>
                <div className="border rounded-lg overflow-hidden" style={{ borderColor: 'var(--border)' }}>
                  <table className="w-full">
                    <thead style={{ background: 'var(--surface-muted)', borderBottom: '1px solid var(--border)' }}>
                      <tr>
                        {['Key Name', 'Last Used', 'Actions'].map(h => (
                          <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="px-4 py-3 text-sm">Mobile App API</td>
                        <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>2024-01-15 10:30</td>
                        <td className="px-4 py-3">
                          <button className="text-red-500 hover:underline text-sm">Revoke</button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <h2 className="text-xl font-semibold mb-5">Notifications</h2>
              <div className="space-y-3">
                {['New User Registration', 'Emergency/SOS Alerts', 'Payment Failures', 'Driver Verification', 'System Maintenance'].map((n, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border rounded-lg" style={cardStyle}>
                    <div>
                      <h3 className="font-medium text-sm">{n}</h3>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Email and SMS notifications</p>
                    </div>
                    <div className="flex gap-4 text-sm">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" className="accent-blue-600" defaultChecked /> Email
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" className="accent-blue-600" /> SMS
                      </label>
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
};

export default Settings;
