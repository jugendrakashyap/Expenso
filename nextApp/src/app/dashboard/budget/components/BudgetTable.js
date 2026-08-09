'use client';

export default function BudgetTable({ pagedEntries, page, pageSize = 10, onRowClick }) {
  return (
    <div className="rounded-xl border overflow-hidden mb-5" style={{ borderColor: 'var(--border)' }}>
      <table className="w-full">
        <thead style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-muted)' }}>
          <tr>
            {['Sr.', 'Date', 'Amount', 'Income Source'].map(h => (
              <th
                key={h}
                className="px-6 py-3 text-left text-xs font-semibold uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pagedEntries.length > 0 ? (
            pagedEntries.map((value, index) => (
              <tr
                key={value._id || index}
                className="cursor-pointer transition-colors"
                style={{ borderBottom: '1px solid var(--border)' }}
                onClick={() => onRowClick(value)}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-muted)'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
              >
                <td className="px-6 py-4 font-medium" style={{ color: 'var(--text)' }}>
                  {(page - 1) * pageSize + index + 1}
                </td>
                <td className="px-6 py-4" style={{ color: 'var(--text-muted)' }}>
                  {new Date(value.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-6 py-4 font-semibold text-emerald-600 dark:text-emerald-400">
                  ₹{Number(value.amount).toLocaleString()}
                </td>
                <td className="px-6 py-4" style={{ color: 'var(--text)' }}>
                  {value.incomeSource}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} className="px-6 py-8 text-center" style={{ color: 'var(--text-muted)' }}>
                No data found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
