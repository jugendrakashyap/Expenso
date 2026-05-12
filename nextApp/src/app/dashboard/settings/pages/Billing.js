import React from 'react'

export default function Billing() {
    const cardStyle = { background: 'var(--surface-muted)', borderColor: 'var(--border)' };
    return (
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
    )
}
