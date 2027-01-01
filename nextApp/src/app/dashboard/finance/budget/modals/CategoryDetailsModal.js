'use client';

import { useMemo } from 'react';
import { CATEGORIES } from '../constants';

export default function CategoryDetailsModal({ category, entries, onClose }) {
  const categoryConfig = CATEGORIES.find(c => c.key === category) || { label: category, color: '#6b7280' };

  const expenses = useMemo(() => {
    const list = [];
    entries.forEach(entry => {
      entry.expenses?.forEach(exp => {
        if (exp.category === category) {
          list.push({
            ...exp,
            parentDate: entry.date,
            source: entry.incomeSource
          });
        }
      });
    });
    // Sort by date descending
    return list.sort((a, b) => new Date(b.date || b.parentDate) - new Date(a.date || a.parentDate));
  }, [category, entries]);

  const total = expenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);

  return (
    <div
      className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/50 p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-2xl max-h-[85vh] border border-border bg-surface rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="flex justify-between items-center px-6 py-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-4 h-4 rounded-full" style={{ backgroundColor: categoryConfig.color }} />
            <div>
              <h2 className="font-bold text-lg">{categoryConfig.label || categoryConfig.key} Details</h2>
              <p className="text-xs mt-0.5 text-text-muted">
                {expenses.length} entries · Total: <span className="font-semibold text-text">₹{total.toLocaleString()}</span>
              </p>
            </div>
          </div>
          <button
            className="w-8 h-8 border border-border rounded-lg text-xl flex items-center justify-center hover:opacity-60 cursor-pointer"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {expenses.length > 0 ? (
            <div className="border border-border rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-surface-muted border-b border-border">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-xs uppercase text-text-muted">Date</th>
                    <th className="px-4 py-3 font-semibold text-xs uppercase text-text-muted">Type</th>
                    <th className="px-4 py-3 font-semibold text-xs uppercase text-text-muted">From (Income)</th>
                    <th className="px-4 py-3 font-semibold text-xs uppercase text-right text-text-muted">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {expenses.map((exp, i) => (
                    <tr key={i} className="hover:bg-black/5 transition-colors">
                      <td className="px-4 py-3 text-text-muted">
                        {new Date(exp.date || exp.parentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-3 font-medium">{exp.type || '—'}</td>
                      <td className="px-4 py-3 text-text-muted">{exp.source}</td>
                      <td className="px-4 py-3 font-semibold text-right">₹{Number(exp.amount).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center text-text-muted">
              No expenses recorded for this category in the selected period.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
