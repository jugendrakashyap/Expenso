import React from 'react'
import { useSession } from 'next-auth/react';

export default function Profile() {
    const { data: session } = useSession();
    const user = session?.user || {};

    const inputCls = { background: 'var(--input-bg)', color: 'var(--text)', borderColor: 'var(--border)' };
    const Input = ({ type = 'text', ...props }) => (
        <input
            type={type}
            className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            style={inputCls}
            {...props}
        />
    );
    return (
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
    )
}
