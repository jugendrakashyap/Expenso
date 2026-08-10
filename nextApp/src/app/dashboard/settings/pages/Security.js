import React from 'react'

export default function Security() {
    const inputCls = { background: 'var(--input-bg)', color: 'var(--text)', borderColor: 'var(--border)' };
    const cardStyle = { background: 'var(--surface-muted)', borderColor: 'var(--border)' };
    const Toggle = ({ checked, onChange }) => (
        <label className="relative inline-flex items-center cursor-pointer select-none">
            <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
            <div className="w-11 h-6 bg-neutral-300 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:after:bg-white peer-checked:after:bg-white dark:peer-checked:after:bg-neutral-950 after:rounded-full after:h-5 after:w-5 after:transition-all after:shadow-sm peer-checked:bg-neutral-900 dark:peer-checked:bg-white transition-colors" />
        </label>
    );

    const Input = ({ type = 'text', ...props }) => (
        <input
            type={type}
            className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-neutral-400 text-sm"
            style={inputCls}
            {...props}
        />
    );
    return (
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
                            <button className="px-4 py-2 text-sm font-semibold rounded-lg hover:opacity-90 shadow-xs whitespace-nowrap cursor-pointer" style={{ background: 'var(--text)', color: 'var(--bg)' }}>Verify</button>
                        </div>
                        <div className="flex gap-3 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                            <input type="password" disabled placeholder="New Password" className="flex-1 border rounded-lg px-3 py-2 text-sm opacity-50" style={inputCls} />
                            <input type="password" disabled placeholder="Confirm Password" className="flex-1 border rounded-lg px-3 py-2 text-sm opacity-50" style={inputCls} />
                            <button disabled className="opacity-40 px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap cursor-not-allowed" style={{ background: 'var(--text)', color: 'var(--bg)' }}>Save</button>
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
    )
}
