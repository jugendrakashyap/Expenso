import React from 'react'

export default function Notifications() {

    const cardStyle = { background: 'var(--surface-muted)', borderColor: 'var(--border)' };
    return (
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
    )
}
