'use client';
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../../../redux/themeSlice';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import { removeToken } from '../../lib/auth';

const tabs = [
  { id: 'general', name: 'General', icon: '⚙️' },
  { id: 'profile', name: 'Profile', icon: '👤' },
  { id: 'security', name: 'Security', icon: '🔒' },
  { id: 'notifications', name: 'Notifications', icon: '🔔' },
  { id: 'billing', name: 'Billing & Plans', icon: '💳' },
  { id: 'integrations', name: 'Integrations', icon: '🔌' },
  { id: 'support', name: 'Help & Support', icon: '❓' },
];

const Settings = () => {
  const mode = useSelector((state) => state.theme.mode);
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('general');
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user || {};

  const handleLogout = async () => {
    removeToken();
    try {
      await signOut({ redirect: false });
    } catch (e) {
      console.error(e);
    } finally {
      window.location.href = '/login';
    }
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
                <div>
                  <h3 className="font-medium">Dark Mode</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Set your theme preference</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{mode === 'dark' ? 'On' : 'Off'}</span>
                  <Toggle checked={mode === 'dark'} onChange={() => dispatch(toggleTheme())} />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg mb-3" style={cardStyle}>
                <div>
                  <h3 className="font-medium">Compact Mode</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Display more information with less spacing</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Off</span>
                  <Toggle checked={false} onChange={() => {}} />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg mb-3" style={cardStyle}>
                <div>
                  <h3 className="font-medium">Language</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Select your preferred language</p>
                </div>
                <select className="border rounded-lg px-3 py-1.5 text-sm outline-none bg-transparent" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
                  <option value="en">English (US)</option>
                  <option value="hi">Hindi</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg mb-3" style={cardStyle}>
                <div>
                  <h3 className="font-medium">Timezone</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Set your local timezone</p>
                </div>
                <select className="border rounded-lg px-3 py-1.5 text-sm outline-none bg-transparent" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
                  <option value="asia/kolkata">Asia/Kolkata (IST)</option>
                  <option value="utc">UTC</option>
                  <option value="america/new_york">America/New York (EST)</option>
                  <option value="europe/london">Europe/London (GMT)</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg mb-6" style={cardStyle}>
                <div>
                  <h3 className="font-medium">Export Data</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Download a copy of your personal data</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-1.5 rounded-lg border text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
                  <span>📥</span> Export
                </button>
              </div>

              <h2 className="text-xl font-semibold mb-5 text-red-500">Danger Zone</h2>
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
              <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                  {user.image ? (
                    <img src={user.image} alt={user.name} className="w-20 h-20 rounded-full object-cover border-2" style={{ borderColor: 'var(--border)' }} referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white bg-blue-500 shadow-sm">
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-lg">{user.name || 'User'}</h3>
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{user.email || 'No email provided'}</p>
                    <button className="mt-2 text-xs px-3 py-1.5 rounded-lg border hover:bg-black/5 dark:hover:bg-white/5 transition-colors font-medium" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
                      Change Photo
                    </button>
                  </div>
                </div>

                <div className="space-y-4 pt-5 border-t" style={{ borderColor: 'var(--border)' }}>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5">Full Name</label>
                    <Input defaultValue={user.name || ''} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5">Phone Number</label>
                    <div className="flex">
                      <span className="border border-r-0 rounded-l-xl px-4 py-2 text-sm flex items-center" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}>+91</span>
                      <input type="tel" placeholder="Enter phone number" className="flex-1 border rounded-r-xl px-4 py-2 outline-none focus:ring-2 focus:ring-[#00B359] focus:border-transparent transition-all" style={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5">Email Address</label>
                    <input type="email" value={user.email || ''} readOnly className="w-full border rounded-xl px-4 py-2 text-sm opacity-60 cursor-not-allowed" style={inputCls} />
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Your email address cannot be changed.</p>
                  </div>
                  <button className="bg-[#00B359] hover:bg-green-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all shadow-[0_4px_14px_0_rgba(0,179,89,0.39)] hover:shadow-[0_6px_20px_rgba(0,179,89,0.23)] mt-2">
                    Save Changes
                  </button>
                </div>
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
                  <Toggle checked={true} onChange={() => { }} />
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

          {activeTab === 'notifications' && (
            <div>
              <h2 className="text-xl font-semibold mb-5">Notifications</h2>
              <div className="space-y-3">
                {['Login Alert', 'New User Registration',].map((n, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border rounded-lg" style={cardStyle}>
                    <div>
                      <h3 className="font-medium text-sm">{n}</h3>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Email and Whatsapp message notifications</p>
                    </div>
                    <div className="flex gap-4 text-sm">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" className="accent-blue-600" defaultChecked /> Email
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" className="accent-blue-600" /> Whatsapp
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'billing' && (
            <div>
              <h2 className="text-xl font-semibold mb-5">Billing & Plans</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-6 border rounded-2xl" style={{ ...cardStyle, background: 'linear-gradient(to right, rgba(0, 179, 89, 0.1), transparent)' }}>
                  <div>
                    <span className="px-2.5 py-1 text-xs font-bold bg-[#00B359] text-white rounded-md uppercase tracking-wide">Pro Plan</span>
                    <h3 className="font-bold mt-3 text-lg">Active Subscription</h3>
                    <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>Renews on Oct 15, 2026</p>
                  </div>
                  <button className="px-5 py-2.5 text-sm font-semibold rounded-xl border hover:bg-black/5 dark:hover:bg-white/5 transition-all" style={{ borderColor: 'var(--border)' }}>
                    Manage Plan
                  </button>
                </div>
                
                <h3 className="font-semibold text-lg mt-8 mb-4">Payment Methods</h3>
                <div className="flex items-center justify-between p-5 border rounded-xl" style={cardStyle}>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-9 rounded-md bg-gray-800 flex items-center justify-center text-white text-sm font-bold italic shadow-md">VISA</div>
                    <div>
                      <h4 className="font-semibold text-sm">Visa ending in 4242</h4>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Expires 12/28</p>
                    </div>
                  </div>
                  <button className="text-xs text-red-500 font-semibold hover:underline">Remove</button>
                </div>
                <button className="w-full py-3.5 mt-2 border border-dashed rounded-xl text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-colors" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                  + Add New Payment Method
                </button>
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div>
              <h2 className="text-xl font-semibold mb-2">Integrations</h2>
              <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>Connect Expenso with your favorite tools to streamline your workflow.</p>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-5 border rounded-xl" style={cardStyle}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0" style={{ background: 'var(--surface)' }}>
                      <svg viewBox="0 0 48 48" width="28" height="28"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-base">Google Account</h4>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Sync contacts, calendar, and photos seamlessly.</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#00B359] bg-green-100 dark:bg-green-900/30 px-3 py-1.5 rounded-full border border-green-200 dark:border-green-800">Connected</span>
                </div>

                <div className="flex items-center justify-between p-5 border rounded-xl" style={cardStyle}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm" style={{ background: '#25D366' }}>
                      <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-base">WhatsApp</h4>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Send and receive notifications directly in chat.</p>
                    </div>
                  </div>
                  <button className="px-5 py-2 text-xs font-bold rounded-lg bg-black text-white dark:bg-white dark:text-black hover:opacity-80 transition-opacity">Connect</button>
                </div>

                <div className="flex items-center justify-between p-5 border rounded-xl" style={cardStyle}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm" style={{ background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)' }}>
                      <span className="text-white font-bold text-xl">IG</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-base">Instagram</h4>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Link your social presence and contacts.</p>
                    </div>
                  </div>
                  <button className="px-5 py-2 text-xs font-bold rounded-lg bg-black text-white dark:bg-white dark:text-black hover:opacity-80 transition-opacity">Connect</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'support' && (
            <div>
              <h2 className="text-xl font-semibold mb-5">Help & Support</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className="p-6 border rounded-xl hover:border-[#00B359] hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer group" style={cardStyle}>
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">📖</div>
                  <h3 className="font-bold text-lg mb-1">Documentation</h3>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Browse our guides and tutorials to get the most out of Expenso.</p>
                </div>
                <div className="p-6 border rounded-xl hover:border-[#00B359] hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer group" style={cardStyle}>
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">💬</div>
                  <h3 className="font-bold text-lg mb-1">Community Forum</h3>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Join the discussion and learn from other Expenso users.</p>
                </div>
              </div>

              <h3 className="font-semibold text-lg mb-4">Contact Us</h3>
              <form className="space-y-5 max-w-xl">
                <div>
                  <label className="block text-sm font-semibold mb-2">Subject</label>
                  <Input placeholder="How can we help?" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Message</label>
                  <textarea rows={4} className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#00B359] focus:border-transparent text-sm resize-none transition-all" style={inputCls} placeholder="Describe your issue in detail..." />
                </div>
                <button className="bg-[#00B359] hover:bg-green-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all shadow-[0_4px_14px_0_rgba(0,179,89,0.39)] hover:shadow-[0_6px_20px_rgba(0,179,89,0.23)] mt-2">
                  Send Message
                </button>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Settings;
