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
      <div
        className="w-full max-w-2xl mx-4 border rounded-2xl shadow-2xl overflow-hidden"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)', maxHeight: '90vh' }}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h1 className="text-lg font-bold">Entry Details</h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{formattedDate}</p>
          </div>
          <button
            className="w-8 h-8 border rounded-lg text-xl cursor-pointer flex items-center justify-center transition-opacity hover:opacity-60"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => setPopup('')}
            aria-label="Close"
          >×</button>
        </div>

        <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 64px)' }}>
          {/* Summary strip */}
          <div className="grid grid-cols-3 divide-x" style={{ borderBottom: '1px solid var(--border)', divideColor: 'var(--border)' }}>
            {[
              { label: 'Income', value: `₹${entry.amount}`, color: '#16a34a' },
              { label: 'Spent', value: `₹${totalExpense}`, color: isBalanced ? '#16a34a' : '#dc2626' },
              { label: 'Source', value: entry.incomeSource, color: 'var(--text)' },
            ].map(({ label, value, color }) => (
              <div key={label} className="px-6 py-4" style={{ borderColor: 'var(--border)' }}>
                <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
                <p className="text-xl font-bold" style={{ color }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Balance bar */}
          <div className="px-6 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
              <span>Balance</span>
              <span className={isBalanced ? 'text-green-600 font-semibold' : 'text-red-500 font-semibold'}>
                {isBalanced ? '✓ Balanced' : `₹${Math.abs(entry.amount - totalExpense)} ${totalExpense > entry.amount ? 'over' : 'remaining'}`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-muted)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${balancePct}%`, background: isBalanced ? '#16a34a' : totalExpense > entry.amount ? '#dc2626' : '#2563eb' }}
              />
            </div>
          </div>

          {/* Expense table */}
          {entry.expenses.length > 0 ? (
            <div className="px-6 py-4">
              <p className="text-xs font-semibold uppercase mb-3" style={{ color: 'var(--text-muted)' }}>Expenses</p>
              <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ background: 'var(--surface-muted)', borderBottom: '1px solid var(--border)' }}>
                      {['#', 'Amount', 'Date', 'Type', 'Category'].map(h => (
                        <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {entry.expenses.map((exp, i) => (
                      <tr key={i} style={{ borderBottom: i < entry.expenses.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <td className="px-4 py-3 font-medium" style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                        <td className="px-4 py-3 font-semibold">₹{exp.amount}</td>
                        <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>{exp.date ? new Date(exp.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                        <td className="px-4 py-3">{exp.type || '—'}</td>
                        <td className="px-4 py-3">
                          {exp.category ? (
                            <span
                              className="px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                              style={{ background: categoryColor[exp.category] || '#6b7280' }}
                            >
                              {exp.category}
                            </span>
                          ) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ borderTop: '2px solid var(--border)', background: 'var(--surface-muted)' }}>
                      <td className="px-4 py-2.5 text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }} colSpan={1}>Total</td>
                      <td className="px-4 py-2.5 font-bold" style={{ color: isBalanced ? '#16a34a' : '#dc2626' }}>₹{totalExpense}</td>
                      <td colSpan={3} />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          ) : (
            <div className="px-6 py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>No expenses recorded</div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 px-6 py-4 border-t" style={{ borderColor: 'var(--border)' }}>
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
