export const exportCSV = ({ filteredEntries, sessionFilter }) => {
  const header = ['Sr.', 'Date', 'Amount (₹)', 'Income Source'];
  const rows   = filteredEntries.map((e, i) => [
    i + 1,
    new Date(e.date).toLocaleDateString('en-IN'),
    e.amount,
    e.incomeSource,
  ]);
  const csv = [header, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `budget_${sessionFilter.replace(' ', '_')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
