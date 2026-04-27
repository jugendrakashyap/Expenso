export const exportDetailedPDF = ({
  sessionFilter,
  yearFilter,
  monthFilter,
  MONTHS,
  CATEGORIES,
  stats,
  filteredEntries
}) => {
  // Full detailed PDF: each entry with all its expense line items expanded
  const filename = `budget_detailed_${sessionFilter.replace(' ', '_')}.pdf`;

  const categoryColorMap = Object.fromEntries(CATEGORIES.map(({ key, color }) => [key, color]));

  const entryBlocks = filteredEntries.map((e, i) => {
    const entryDate   = new Date(e.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const totalExp    = (e.expenses || []).reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
    const remaining   = Number(e.amount) - totalExp;
    const balanced    = remaining === 0;

    const expRows = (e.expenses || []).length > 0
      ? (e.expenses || []).map((exp, j) => {
          return `<tr>
            <td style="padding:5px 10px;border-bottom:1px solid #f3f4f6;color:#6b7280;font-size:12px;">${j + 1}</td>
            <td style="padding:5px 10px;border-bottom:1px solid #f3f4f6;font-size:12px;">₹${Number(exp.amount).toLocaleString()}</td>
            <td style="padding:5px 10px;border-bottom:1px solid #f3f4f6;font-size:12px;color:#6b7280;">${exp.date ? new Date(exp.date).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—'}</td>
            <td style="padding:5px 10px;border-bottom:1px solid #f3f4f6;font-size:12px;">${exp.type || '—'}</td>
            <td style="padding:5px 10px;border-bottom:1px solid #f3f4f6;vertical-align:middle;">
               ${exp.category
                 ? `<span style="display:inline-block;background:${categoryColorMap[exp.category] || '#6b7280'};color:#fff;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700;line-height:1.4;vertical-align:middle;letter-spacing:0.3px;">${exp.category}</span>`
                 : '<span style="color:#9ca3af;font-size:12px;vertical-align:middle;">—</span>'}
            </td>
          </tr>`;
        }).join('')
      : `<tr><td colspan="5" style="padding:8px 10px;color:#9ca3af;font-size:12px;text-align:center;">No expenses recorded</td></tr>`;

    return `
      <div style="margin-bottom:20px;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;page-break-inside:avoid;">
        <!-- Entry header -->
        <div style="background:#f9fafb;padding:10px 14px;border-bottom:1px solid #e5e7eb;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <span style="font-weight:700;font-size:13px;color:#111827;">#${i + 1} · ${entryDate}</span>
            <span style="margin-left:10px;color:#6b7280;font-size:12px;">${e.incomeSource}</span>
          </div>
          <div style="display:flex;gap:16px;">
            <div style="text-align:right;">
              <div style="font-size:10px;color:#6b7280;">Income</div>
              <div style="font-weight:700;color:#16a34a;font-size:14px;">₹${Number(e.amount).toLocaleString()}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:10px;color:#6b7280;">Spent</div>
              <div style="font-weight:700;color:#ef4444;font-size:14px;">₹${totalExp.toLocaleString()}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:10px;color:#6b7280;">Remaining</div>
              <div style="font-weight:700;color:${balanced ? '#16a34a' : remaining < 0 ? '#dc2626' : '#2563eb'};font-size:14px;">₹${Math.abs(remaining).toLocaleString()}${remaining < 0 ? ' over' : ''}</div>
            </div>
          </div>
        </div>
        <!-- Expense rows -->
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr style="background:#f3f4f6;">
              <th style="padding:6px 10px;text-align:left;font-size:10px;color:#6b7280;text-transform:uppercase;border-bottom:1px solid #e5e7eb;">#</th>
              <th style="padding:6px 10px;text-align:left;font-size:10px;color:#6b7280;text-transform:uppercase;border-bottom:1px solid #e5e7eb;">Amount</th>
              <th style="padding:6px 10px;text-align:left;font-size:10px;color:#6b7280;text-transform:uppercase;border-bottom:1px solid #e5e7eb;">Date</th>
              <th style="padding:6px 10px;text-align:left;font-size:10px;color:#6b7280;text-transform:uppercase;border-bottom:1px solid #e5e7eb;">Type</th>
              <th style="padding:6px 10px;text-align:left;font-size:10px;color:#6b7280;text-transform:uppercase;border-bottom:1px solid #e5e7eb;">Category</th>
            </tr>
          </thead>
          <tbody>${expRows}</tbody>
        </table>
      </div>`;
  }).join('');

  const html = `
    <div style="font-family:Arial,sans-serif;color:#111827;padding:24px;max-width:760px;margin:auto;">
      <h1 style="font-size:20px;font-weight:700;margin-bottom:4px;">Detailed Budget Report</h1>
      <p style="color:#6b7280;font-size:12px;margin-bottom:6px;">Session: ${sessionFilter}${yearFilter !== 'All' ? ' · Year: ' + yearFilter : ''}${monthFilter !== 'All' ? ' · Month: ' + MONTHS[monthFilter] : ''}</p>
      <p style="color:#6b7280;font-size:12px;margin-bottom:20px;">${filteredEntries.length} entries · Total Income ₹${stats.totalIncome.toLocaleString()} · Total Spent ₹${stats.totalExpense.toLocaleString()} · Savings ₹${Math.abs(stats.savings).toLocaleString()}</p>

      <!-- Summary strip -->
      <div style="display:flex;gap:12px;margin-bottom:24px;flex-wrap:wrap;">
        <div style="flex:1;min-width:120px;border:2px solid #16a34a;border-radius:10px;padding:12px;">
          <div style="font-size:10px;color:#6b7280;margin-bottom:2px;">Total Income</div>
          <div style="font-size:18px;font-weight:700;color:#16a34a;">₹${stats.totalIncome.toLocaleString()}</div>
        </div>
        <div style="flex:1;min-width:120px;border:2px solid #ef4444;border-radius:10px;padding:12px;">
          <div style="font-size:10px;color:#6b7280;margin-bottom:2px;">Total Spent</div>
          <div style="font-size:18px;font-weight:700;color:#ef4444;">₹${stats.totalExpense.toLocaleString()}</div>
        </div>
        <div style="flex:1;min-width:120px;border:2px solid ${stats.savings >= 0 ? '#16a34a' : '#dc2626'};border-radius:10px;padding:12px;">
          <div style="font-size:10px;color:#6b7280;margin-bottom:2px;">Net Savings</div>
          <div style="font-size:18px;font-weight:700;color:${stats.savings >= 0 ? '#16a34a' : '#dc2626'};">₹${Math.abs(stats.savings).toLocaleString()}</div>
          <div style="font-size:10px;color:${stats.savings >= 0 ? '#16a34a' : '#dc2626'}">${stats.savings >= 0 ? Math.round(stats.savingsPct) + '% saved' : 'Over budget'}</div>
        </div>
      </div>

      <!-- Detailed Entries -->
      <h2 style="font-size:14px;font-weight:600;margin-bottom:12px;">Entries with Expenses</h2>
      ${entryBlocks || '<p style="color:#9ca3af;text-align:center;padding:24px;">No entries found</p>'}

      <p style="margin-top:16px;font-size:10px;color:#9ca3af;">Generated by Expenso · ${new Date().toLocaleString('en-IN')}</p>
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