'use client';
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../../../redux/themeSlice';

const Settings = () => {
  const mode = useSelector((state) => state.theme.mode);
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('general');

  const tabs = [
    { id: 'general', name: 'General', icon: '⚙️' },
    { id: 'profile', name: 'Profile', icon: '👤' },
    { id: 'security', name: 'Security', icon: '🔒' },
    { id: 'roles', name: 'Roles & Permissions', icon: '👥' },
    { id: 'api', name: 'API Keys', icon: '🔑' },
    { id: 'notifications', name: 'Notifications', icon: '🔔' },
  ];

  const inputCls = "w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500";
  const disabledInputCls = "w-full border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-lg px-3 py-2";
  const cardCls = "flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800/50";

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Settings</h1>

      <div className="flex gap-6">
        {/* Sidebar Tabs */}
        <div className="w-64 shrink-0 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <nav className="p-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center px-4 py-2.5 text-sm text-left rounded-lg mb-1 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold border-l-4 border-blue-600 dark:border-blue-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <span className="mr-3">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          {activeTab === 'general' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">General Settings</h2>
              <div className={cardCls}>
                <h3 className="font-medium text-gray-800 dark:text-gray-200">Dark Mode</h3>
                <div className="flex items-center gap-3">
                  <p className="text-sm text-gray-500 dark:text-gray-400">{mode === 'dark' ? 'On' : 'Off'}</p>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={mode === 'dark'} onChange={() => dispatch(toggleTheme())} />
                    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">Profile</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Name</label>
                  <input type="text" defaultValue="Jugendra Kashyap" className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Phone</label>
                  <div className="flex">
                    <p className="border border-gray-300 dark:border-gray-600 border-r-0 rounded-l-lg px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-sm">+91</p>
                    <input type="number" defaultValue="<phone_number>" disabled className={`${disabledInputCls} rounded-l-none`} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
                  <input type="email" defaultValue="<email>" disabled className={disabledInputCls} />
                </div>
                <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">Save Changes</button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">Security Settings</h2>
              <div className="space-y-4">
                <div className={cardCls}>
                  <div>
                    <h3 className="font-medium text-gray-800 dark:text-gray-200">Two-Factor Authentication</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Require TFA for admin access</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Session Timeout (minutes)</label>
                  <input type="number" defaultValue="30" className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Change Password</label>
                  <div className="flex flex-col gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div className="flex gap-3">
                      <input type="password" placeholder="Current Password" className={`${inputCls} flex-1`} />
                      <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 text-white rounded-lg text-sm transition-colors">Verify</button>
                    </div>
                    <div className="flex gap-3 border-t border-gray-200 dark:border-gray-700 pt-3">
                      <input type="password" disabled placeholder="New Password" className={`${disabledInputCls} flex-1`} />
                      <input type="password" disabled placeholder="Confirm Password" className={`${disabledInputCls} flex-1`} />
                      <button disabled className="bg-blue-600 opacity-50 px-4 py-2 text-white rounded-lg text-sm">Save</button>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-2">Action Logs</h3>
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 max-h-40 overflow-y-auto bg-gray-50 dark:bg-gray-800">
                    <div className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                      <p>2024-01-15 10:30 - Admin logged in</p>
                      <p>2024-01-15 10:25 - User blocked</p>
                      <p>2024-01-15 10:20 - Payment approved: ₹2,450</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'roles' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">Roles & Permissions</h2>
              <div className="space-y-4">
                {['Super Admin', 'Admin'].map((role) => (
                  <div key={role} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50">
                    <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-3">{role}</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-700 dark:text-gray-300">
                      {['Dashboard', 'Users', 'Rides', 'Payments', 'Reports', 'Settings'].map((perm) => (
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
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">API Keys</h2>
              <div className="space-y-4">
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">Generate New API Key</button>
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        {['Key Name', 'Last Used', 'Actions'].map(h => (
                          <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      <tr>
                        <td className="px-4 py-3 text-sm text-gray-800 dark:text-gray-200">Mobile App API</td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">2024-01-15 10:30</td>
                        <td className="px-4 py-3">
                          <button className="text-red-600 dark:text-red-400 hover:underline text-sm">Revoke</button>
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
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">Notification Settings</h2>
              <div className="space-y-3">
                {['New User Registration', 'Emergency/SOS Alerts', 'Payment Failures', 'Driver Verification', 'System Maintenance'].map((notification, index) => (
                  <div key={index} className={cardCls}>
                    <div>
                      <h3 className="font-medium text-gray-800 dark:text-gray-200 text-sm">{notification}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Email and SMS notifications</p>
                    </div>
                    <div className="flex space-x-4 text-sm text-gray-700 dark:text-gray-300">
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
