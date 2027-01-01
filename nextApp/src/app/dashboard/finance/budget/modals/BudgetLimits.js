import { useState } from 'react'

const CATEGORIES = [
    { key: 'Bike', color: '#ca8a04' },
    { key: 'Ration', color: '#ea580c' },
    { key: 'Home Rent', color: '#9333ea' },
    { key: 'Home Essentials', label: 'Essentials', color: '#db2777' },
    { key: 'Academic', color: '#2563eb' },
    { key: 'Hostel', color: '#0d9488' },
    { key: 'Laptop', color: '#4f46e5' },
    { key: 'Electricity Bill', color: '#059669' },
    { key: 'Recharge', color: '#0284c7' },
    { key: 'Other', color: '#dc2626' },
];

export default function BudgetLimits({ limits, onSave, onClose }) {
    const [local, setLocal] = useState({ ...limits });

    return (
        <div className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/50"
            onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="w-full max-w-md mx-4 border border-border bg-surface rounded-2xl shadow-2xl overflow-hidden">
                <div className="flex justify-between items-center px-6 py-4 border-b border-border">
                    <div>
                        <h2 className="font-bold text-base">Category Spending Limits</h2>
                        <p className="text-xs mt-0.5 text-text-muted">Set ₹ limit per category (0 = no limit)</p>
                    </div>
                    <button className="w-8 h-8 border border-border rounded-lg text-xl flex items-center justify-center hover:opacity-60 cursor-pointer" onClick={onClose}>×</button>
                </div>
                <div className="px-6 py-5 flex flex-col gap-4">
                    <div className="flex items-center gap-3 pb-4 border-b border-border">
                        <span className="w-3 h-3 rounded-full flex-shrink-0 bg-green-600" />
                        <span className="text-sm flex-1 font-semibold">Total Income (Target)</span>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-muted">₹</span>
                            <input
                                type="number" min="0"
                                className="border border-border bg-input-bg text-text rounded-lg pl-7 pr-3 py-1.5 text-sm w-32 outline-none focus:ring-2 focus:ring-blue-500"
                                value={local['TOTAL_INCOME'] || ''}
                                onChange={e => setLocal(p => ({ ...p, ['TOTAL_INCOME']: Number(e.target.value) }))}
                                placeholder="No limit"
                            />
                        </div>
                    </div>
                    {CATEGORIES.map(({ key, label, color }) => (
                        <div key={key} className="flex items-center gap-3">
                            <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                            <span className="text-sm flex-1">{label || key}</span>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-muted">₹</span>
                                <input
                                    type="number" min="0"
                                    className="border border-border bg-input-bg text-text rounded-lg pl-7 pr-3 py-1.5 text-sm w-32 outline-none focus:ring-2 focus:ring-blue-500"
                                    value={local[key] || ''}
                                    onChange={e => setLocal(p => ({ ...p, [key]: Number(e.target.value) }))}
                                    placeholder="No limit"
                                />
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-border">
                    <button className="px-4 py-2 rounded-lg text-sm bg-surface-muted text-text-muted hover:opacity-70 transition-opacity cursor-pointer" onClick={onClose}>Cancel</button>
                    <button className="px-4 py-2 rounded-lg text-sm font-semibold bg-text text-bg transition-all hover:opacity-90 shadow-xs cursor-pointer"
                        onClick={() => { onSave(local); onClose(); }}>Save Limits</button>
                </div>
            </div>
        </div>
    );
}
