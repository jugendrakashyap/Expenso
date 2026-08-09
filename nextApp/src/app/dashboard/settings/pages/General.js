import React from 'react'
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../../../../redux/themeSlice';
import { signOut } from 'next-auth/react';
import { removeToken } from '@/app/lib/auth';
import { Download, LogOut } from 'lucide-react';

export default function General() {
    const mode = useSelector((state) => state.theme.mode);
    const dispatch = useDispatch();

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

    const Toggle = ({ checked, onChange }) => (
        <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
            <div className="w-11 h-6 bg-neutral-300 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neutral-900 dark:peer-checked:bg-white" />
        </label>
    );

    const inputCls = { background: 'var(--input-bg)', color: 'var(--text)', borderColor: 'var(--border)' };
    const cardStyle = { background: 'var(--surface-muted)', borderColor: 'var(--border)' };
    return (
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
                    <Toggle checked={false} onChange={() => { }} />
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
                <button className="flex items-center gap-2 px-4 py-1.5 rounded-lg border text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
                    <Download size={14} />
                    <span>Export</span>
                </button>
            </div>

            <h2 className="text-xl font-semibold mb-5 text-red-500">Danger Zone</h2>
            <div className="flex items-center justify-between p-4 border rounded-lg" style={{ ...cardStyle, borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                <div>
                    <h3 className="font-medium text-red-500">Logout</h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Sign out from your account</p>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition-colors cursor-pointer shadow-xs"
                >
                    <LogOut size={14} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    )
}
