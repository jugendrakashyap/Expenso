export const exportPDF = ({
  sessionFilter,
  yearFilter,
  monthFilter,
  MONTHS,
  CATEGORIES,
  stats,
  limits,
  filteredEntries
}) => {
  // Build a standalone HTML with hardcoded hex colors to avoid jsPDF's
  // inability to parse Tailwind v4's oklch/lab CSS color functions.
  const filename = `budget_${sessionFilter.replace(' ', '_')}.pdf`;

  const categoryRows = CATEGORIES.map(({ key, label, color }) => {
    const spent = stats.cats[key];
    const limit = limits[key] || 0;
    const over  = limit > 0 && spent > limit;
    return `<tr>
      <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;">${label || key}</td>
      <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:${color};">₹${spent.toLocaleString()}</td>
      <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">${limit > 0 ? `₹${limit.toLocaleString()}` : '—'}</td>
      <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;color:${over ? '#dc2626' : '#16a34a'};font-weight:600;">${over ? '⚠ Over limit' : '✓ OK'}</td>
    </tr>`;
  }).join('');

  const entryRows = filteredEntries.map((e, i) => `<tr>
    <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">${i + 1}</td>
    <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;">${new Date(e.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
    <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#16a34a;">₹${Number(e.amount).toLocaleString()}</td>
    <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;">${e.incomeSource}</td>
  </tr>`).join('');

  const html = `
    <div style="font-family:Arial,sans-serif;color:#111827;padding:24px;max-width:720px;margin:auto;">
      <h1 style="font-size:20px;font-weight:700;margin-bottom:4px;">Budget Report</h1>
      <p style="color:#6b7280;font-size:12px;margin-bottom:20px;">Session: ${sessionFilter}${yearFilter !== 'All' ? ' · Year: ' + yearFilter : ''}${monthFilter !== 'All' ? ' · Month: ' + MONTHS[monthFilter] : ''}</p>

      <!-- Summary -->
      <div style="display:flex;gap:16px;margin-bottom:24px;flex-wrap:wrap;">
        <div style="flex:1;min-width:140px;border:2px solid #16a34a;border-radius:12px;padding:16px;">
          <div style="font-size:11px;color:#6b7280;margin-bottom:4px;">Total Income</div>
          <div style="font-size:22px;font-weight:700;color:#16a34a;">₹${stats.totalIncome.toLocaleString()}</div>
        </div>
        <div style="flex:1;min-width:140px;border:2px solid #ef4444;border-radius:12px;padding:16px;">
          <div style="font-size:11px;color:#6b7280;margin-bottom:4px;">Total Spent</div>
          <div style="font-size:22px;font-weight:700;color:#ef4444;">₹${stats.totalExpense.toLocaleString()}</div>
        </div>
        <div style="flex:1;min-width:140px;border:2px solid ${stats.savings >= 0 ? '#16a34a' : '#dc2626'};border-radius:12px;padding:16px;">
          <div style="font-size:11px;color:#6b7280;margin-bottom:4px;">Net Savings</div>
          <div style="font-size:22px;font-weight:700;color:${stats.savings >= 0 ? '#16a34a' : '#dc2626'};">₹${Math.abs(stats.savings).toLocaleString()}</div>
          <div style="font-size:10px;color:${stats.savings >= 0 ? '#16a34a' : '#dc2626'};">${stats.savings >= 0 ? Math.round(stats.savingsPct) + '% saved' : 'Over budget'}</div>
        </div>
      </div>

      <!-- Category Breakdown -->
      <h2 style="font-size:14px;font-weight:600;margin-bottom:8px;">Category Breakdown</h2>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px;">
        <thead>
          <tr style="background:#f9fafb;">
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#6b7280;text-transform:uppercase;border-bottom:2px solid #e5e7eb;">Category</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#6b7280;text-transform:uppercase;border-bottom:2px solid #e5e7eb;">Spent</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#6b7280;text-transform:uppercase;border-bottom:2px solid #e5e7eb;">Limit</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#6b7280;text-transform:uppercase;border-bottom:2px solid #e5e7eb;">Status</th>
          </tr>
        </thead>
        <tbody>${categoryRows}</tbody>
      </table>

      <!-- Entries Table -->
      <h2 style="font-size:14px;font-weight:600;margin-bottom:8px;">All Entries (${filteredEntries.length})</h2>
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <thead>
          <tr style="background:#f9fafb;">
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#6b7280;text-transform:uppercase;border-bottom:2px solid #e5e7eb;">Sr.</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#6b7280;text-transform:uppercase;border-bottom:2px solid #e5e7eb;">Date</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#6b7280;text-transform:uppercase;border-bottom:2px solid #e5e7eb;">Amount</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#6b7280;text-transform:uppercase;border-bottom:2px solid #e5e7eb;">Source</th>
          </tr>
        </thead>
        <tbody>${entryRows || '<tr><td colspan="4" style="padding:16px 12px;color:#9ca3af;text-align:center;">No entries found</td></tr>'}</tbody>
      </table>

      <p style="margin-top:24px;font-size:10px;color:#9ca3af;">Generated by Expenso · ${new Date().toLocaleString('en-IN')}</p>
    </div>`;

  const container = document.createElement('div');
  container.innerHTML = html;
  document.body.appendChild(container);

  import('html2pdf.js').then(({ default: html2pdf }) => {
    html2pdf().set({
      margin: 6,
      filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    }).from(container).save().finally(() => {
      document.body.removeChild(container);
    });
  });
};
