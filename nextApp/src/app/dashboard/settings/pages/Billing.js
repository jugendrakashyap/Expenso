import React from 'react'

export default function Billing() {
    const cardStyle = { background: 'var(--surface-muted)', borderColor: 'var(--border)' };
    return (
        <div>
            <h2 className="text-xl font-semibold mb-5">Billing & Plans</h2>
            <div className="space-y-4">
                <div className="flex items-center justify-between p-6 border rounded-2xl" style={cardStyle}>
                    <div>
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-md uppercase tracking-wide" style={{ background: 'var(--text)', color: 'var(--bg)' }}>Pro Plan</span>
                        <h3 className="font-bold mt-3 text-lg">Active Subscription</h3>
                        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>Renews on Oct 15, 2026</p>
                    </div>
                    <button className="px-5 py-2.5 text-sm font-semibold rounded-xl border hover:opacity-80 transition-all cursor-pointer" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
                        Manage Plan
                    </button>
                </div>

                <h3 className="font-semibold text-lg mt-8 mb-4">Payment Methods</h3>
                <div className="flex items-center justify-between p-5 border rounded-xl" style={cardStyle}>
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-9 rounded-md flex items-center justify-center text-xs font-bold italic shadow-xs" style={{ background: 'var(--text)', color: 'var(--bg)' }}>VISA</div>
                        <div>
                            <h4 className="font-semibold text-sm">Visa ending in 4242</h4>
                            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Expires 12/28</p>
                        </div>
                    </div>
                    <button className="text-xs text-red-500 font-semibold hover:underline cursor-pointer">Remove</button>
                </div>
                <button className="w-full py-3.5 mt-2 border border-dashed rounded-xl text-sm font-semibold hover:opacity-80 transition-colors cursor-pointer" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                    + Add New Payment Method
                </button>
            </div>
        </div>
    )
}
