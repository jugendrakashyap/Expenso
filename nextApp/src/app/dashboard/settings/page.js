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

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>

      <div className="flex">
        {/* Sidebar Tabs */}
        <div className="w-64 rounded-lg border border-gray-200/50 shadow-lg mr-6">
          <nav className="p-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center px-4 py-3 text-left rounded-xl mb-2 transition-colors ${activeTab === tab.id
                  ? 'bg-gray-200/50 border-l-4'
                  : 'hover:bg-gray-200/50'
                  }`}
              >
                <span className="mr-3">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 rounded-lg border border-gray-200/50 shadow-lg p-6">
          {activeTab === 'general' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">General Settings</h2>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border border-gray-200/50 rounded-lg">
                  <h3 className="font-medium">Dark Mode</h3>
                  <div className='flex'>
                    <p className="mr-3">{mode === 'dark' ? 'On' : 'Off'}</p>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={mode === 'dark'} onChange={(e) => dispatch(toggleTheme())} />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
                {/* <div>
                  <label className="block text-sm font-medium mb-2">Platform Name</label>
                  <input type="text" defaultValue="Name here" className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Logo Upload</label>
                  <div className="border-2 border-dashed border-gray-200/50 rounded-lg p-6 text-center">
                    <p className="text-gray-500">Click to upload or drag and drop</p>
                  </div>
                </div> */}
                {/* <div>
                  <label className="block text-sm font-medium mb-2">Support Contact</label>
                  <input type="email" defaultValue="support@herrides.com" className="w-full border rounded-lg px-3 py-2" />
                </div> */}
                {/* <button className="bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700">
                  Save Changes
                </button> */}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Profile</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Name</label>
                  <input type="text" defaultValue="Jugendra Kashyap" className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone</label>
                  <div className="flex">
                    <p className='border-y border-l rounded-tl-lg rounded-bl-lg px-3 py-2 bg-gray-200/50'>+91</p>
                    <input type="number" defaultValue="7217205976" disabled={true} className="w-full border rounded-tr-lg rounded-br-lg px-3 py-2 bg-gray-200/50" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <input type="email" defaultValue="kjugendra63@gmail.com" disabled={true} className="w-full border rounded-lg px-3 py-2 bg-gray-200/50" />
                </div>
                <button className="bg-green-600 text-white px-4 py-2 rounded-lg">
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Security Settings</h2>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Two-Factor Authentication</h3>
                    <p className="text-sm text-gray-600">Require TFA for admin access</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Session Timeout (minutes)</label>
                  <input type="number" defaultValue="30" className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div className="">
                  <label className="block text-sm font-medium mb-2">Change Password</label>
                  <div className='flex flex-col gap-3 items-center justify-between p-4 border rounded-lg'>
                    <div className='flex flex-row justify-between w-full gap-3'>
                      <input type="password" placeholder='Enter Current Password' className="w-full border rounded-lg px-3 py-2" />
                      <button className="bg-blue-600 px-4 py-2 text-white rounded-lg hover:bg-blue-700">Verify</button>
                    </div>
                    <div className='flex justify-between w-full gap-3 border-t pt-4'>
                      <input type="password" disabled={true} placeholder='Enter New Password' className="w-full border rounded-lg bg-gray-200/50 px-3 py-2" />
                      <input type="password" disabled={true} placeholder='Confirm New Password' className="w-full border rounded-lg bg-gray-200/50 px-3 py-2" />
                      <button className="bg-blue-600 px-4 py-2 text-white rounded-lg hover:bg-blue-700" disabled={true}>Save</button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className='flex flex-col gap-3'>
                    <h3 className="font-medium">Password Manager</h3>
                  </div>
                </div>
                <div>
                  <h3 className="font-medium mb-2">Action Logs</h3>
                  <div className="border rounded-lg p-4 max-h-40 overflow-y-auto">
                    <div className="text-sm space-y-1">
                      <p>2024-01-15 10:30 - Admin logged in</p>
                      <p>2024-01-15 10:25 - User blocked: john@email.com</p>
                      <p>2024-01-15 10:20 - Payment approved: ₹2,450</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'roles' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Roles & Permissions</h2>
              <div className="space-y-4">
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">Super Admin</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <label className="flex items-center"><input type="checkbox" className="mr-2" defaultChecked /> Dashboard</label>
                    <label className="flex items-center"><input type="checkbox" className="mr-2" defaultChecked /> Users</label>
                    <label className="flex items-center"><input type="checkbox" className="mr-2" defaultChecked /> Rides</label>
                    <label className="flex items-center"><input type="checkbox" className="mr-2" defaultChecked /> Payments</label>
                    <label className="flex items-center"><input type="checkbox" className="mr-2" defaultChecked /> Reports</label>
                    <label className="flex items-center"><input type="checkbox" className="mr-2" defaultChecked /> Settings</label>
                  </div>
                </div>
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">Admin</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <label className="flex items-center"><input type="checkbox" className="mr-2" defaultChecked /> Dashboard</label>
                    <label className="flex items-center"><input type="checkbox" className="mr-2" defaultChecked /> Users</label>
                    <label className="flex items-center"><input type="checkbox" className="mr-2" defaultChecked /> Rides</label>
                    <label className="flex items-center"><input type="checkbox" className="mr-2" defaultChecked /> Payments</label>
                    <label className="flex items-center"><input type="checkbox" className="mr-2" /> Reports</label>
                    <label className="flex items-center"><input type="checkbox" className="mr-2" /> Settings</label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">API Keys</h2>
              <div className="space-y-4">
                <button className="bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700">
                  Generate New API Key
                </button>
                <div className="border rounded-lg">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Key Name</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Last Used</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      <tr>
                        <td className="px-4 py-2">Mobile App API</td>
                        <td className="px-4 py-2">2024-01-15 10:30</td>
                        <td className="px-4 py-2">
                          <button className="text-red-600 hover:text-red-800">Revoke</button>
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
              <h2 className="text-xl font-semibold mb-4">Notification Settings</h2>
              <div className="space-y-4">
                {[
                  'New User Registration',
                  'Emergency/SOS Alerts',
                  'Payment Failures',
                  'Driver Verification',
                  'System Maintenance'
                ].map((notification, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">{notification}</h3>
                      <p className="text-sm text-gray-600">Email and SMS notifications</p>
                    </div>
                    <div className="flex space-x-4">
                      <label className="flex items-center">
                        <input type="checkbox" className="mr-2" defaultChecked />
                        Email
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="mr-2" />
                        SMS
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