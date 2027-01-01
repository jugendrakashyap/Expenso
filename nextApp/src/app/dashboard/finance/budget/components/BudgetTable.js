'use client';

export default function BudgetTable({ pagedEntries, page, pageSize = 10, onRowClick }) {
  return (
    <div className="rounded-xl border border-border overflow-hidden mb-5">
      <table className="w-full">
        <thead className="border-b border-border bg-surface-muted">
          <tr>
            {['Sr.', 'Date', 'Amount', 'Income Source'].map(h => (
              <th
                key={h}
                className="px-6 py-3 text-left text-xs font-semibold uppercase text-text-muted"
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
                className="cursor-pointer transition-colors border-b border-border hover:bg-surface-muted"
                onClick={() => onRowClick(value)}
              >
                <td className="px-6 py-4 font-medium text-text">
                  {(page - 1) * pageSize + index + 1}
                </td>
                <td className="px-6 py-4 text-text-muted">
                  {new Date(value.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-6 py-4 font-semibold text-emerald-600 dark:text-emerald-400">
                  ₹{Number(value.amount).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-text">
                  {value.incomeSource}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} className="px-6 py-8 text-center text-text-muted">
                No data found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
