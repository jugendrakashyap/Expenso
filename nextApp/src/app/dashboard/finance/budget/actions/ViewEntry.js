import { useEffect, useMemo } from 'react';

const CATEGORIES = ['Bike', 'Ration', 'Home Essentials', 'Home Rent', 'Grocery', 'Academic', 'Hostel', 'Laptop', 'Electricity Bill', 'Recharge', 'Other'];

const categoryColor = {
  Bike: '#ca8a04',
  Ration: '#ea580c',
  'Home Rent': '#9333ea',
  'Home Essentials': '#db2777',
  Grocery: '#0891b2',
  Academic: '#2563eb',
  Hostel: '#0d9488',
  Laptop: '#4f46e5',
  'Electricity Bill': '#059669',
  Recharge: '#0284c7',
  Other: '#dc2626',
};

export default function ViewEntry({ setPopup, entry, setId }) {
  const formattedDate = new Date(entry.date).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  const totalExpense = useMemo(
    () => entry.expenses.reduce((acc, item) => acc + (Number(item.amount) || 0), 0),
    [entry.expenses]
  );

  const isBalanced = totalExpense === Number(entry.amount);
  const balancePct = entry.amount > 0 ? Math.min((totalExpense / entry.amount) * 100, 100) : 0;

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setPopup(''); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPopup]);

  return (
    <div
      className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/50"
      onClick={(e) => { if (e.target === e.currentTarget) setPopup(''); }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] mx-4 border border-border bg-surface rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-border">
          <div>
            <h1 className="text-lg font-bold">Entry Details</h1>
            <p className="text-xs mt-0.5 text-text-muted">{formattedDate}</p>
          </div>
          <button
            className="w-8 h-8 border border-border rounded-lg text-xl cursor-pointer flex items-center justify-center transition-opacity hover:opacity-60"
            onClick={() => setPopup('')}
            aria-label="Close"
          >×</button>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-64px)]">
          {/* Summary strip */}
          <div className="grid grid-cols-3 divide-x divide-border border-b border-border">
            {[
              { label: 'Income', value: `₹${entry.amount}`, colorClass: 'text-green-600' },
              { label: 'Spent', value: `₹${totalExpense}`, colorClass: isBalanced ? 'text-green-600' : 'text-red-600' },
              { label: 'Source', value: entry.incomeSource, colorClass: 'text-text' },
            ].map(({ label, value, colorClass }) => (
              <div key={label} className="px-6 py-4">
                <p className="text-xs font-medium mb-1 text-text-muted">{label}</p>
                <p className={`text-xl font-bold ${colorClass}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Balance bar */}
          <div className="px-6 py-3 border-b border-border">
            <div className="flex justify-between text-xs mb-1.5 text-text-muted">
              <span>Balance</span>
              <span className={isBalanced ? 'text-green-600 font-semibold' : 'text-red-500 font-semibold'}>
                {isBalanced ? '✓ Balanced' : `₹${Math.abs(entry.amount - totalExpense)} ${totalExpense > entry.amount ? 'over' : 'remaining'}`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden bg-surface-muted">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isBalanced ? 'bg-green-600' : totalExpense > entry.amount ? 'bg-red-600' : 'bg-blue-600'
                }`}
                style={{ width: `${balancePct}%` }}
              />
            </div>
          </div>

          {/* Expense table */}
          {entry.expenses.length > 0 ? (
            <div className="px-6 py-4">
              <p className="text-xs font-semibold uppercase mb-3 text-text-muted">Expenses</p>
              <div className="rounded-xl overflow-hidden border border-border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-surface-muted border-b border-border">
                      {['#', 'Amount', 'Date', 'Type', 'Category'].map(h => (
                        <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold uppercase text-text-muted">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {entry.expenses.map((exp, i) => (
                      <tr key={i} className="border-b border-border last:border-b-0">
                        <td className="px-4 py-3 font-medium text-text-muted">{i + 1}</td>
                        <td className="px-4 py-3 font-semibold">₹{exp.amount}</td>
                        <td className="px-4 py-3 text-text-muted">{exp.date ? new Date(exp.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                        <td className="px-4 py-3">{exp.type || '—'}</td>
                        <td className="px-4 py-3">
                          {exp.category ? (
                            <span
                              className="px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                              style={{ backgroundColor: categoryColor[exp.category] || '#6b7280' }}
                            >
                              {exp.category}
                            </span>
                          ) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-border bg-surface-muted">
                      <td className="px-4 py-2.5 text-xs font-semibold uppercase text-text-muted" colSpan={1}>Total</td>
                      <td className={`px-4 py-2.5 font-bold ${isBalanced ? 'text-green-600' : 'text-red-600'}`}>₹{totalExpense}</td>
                      <td colSpan={3} />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          ) : (
            <div className="px-6 py-8 text-center text-sm text-text-muted">No expenses recorded</div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 px-6 py-4 border-t border-border">
            <button
              className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium cursor-pointer transition-colors"
              onClick={() => { setId(entry._id); setPopup('EditEntry'); }}
            >
              ✏️ Edit
            </button>
            <button
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium cursor-pointer transition-colors"
              onClick={() => { setId(entry._id); setPopup('DeleteEntry'); }}
            >
              🗑 Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
