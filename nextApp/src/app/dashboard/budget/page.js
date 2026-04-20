'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import dynamic from 'next/dynamic';
import PageHeader from '@/components/PageHeader';
import { BudgetSkeleton } from '@/components/Skeleton';

const Toast = dynamic(() => import('@/components/Toast'));
const AddEntry = dynamic(() => import('@/components/budget/AddEntry'));
const ViewEntry = dynamic(() => import('@/components/budget/ViewEntry'));
const EditEntry = dynamic(() => import('@/components/budget/EditEntry'));
const DeleteEntry = dynamic(() => import('@/components/budget/DeleteEntry'));

const CATEGORIES = [
  { key: 'Petrol',         color: '#ca8a04' },
  { key: 'Ration',         color: '#ea580c' },
  { key: 'Home Rent',      color: '#9333ea' },
  { key: 'Home Essentials',label: 'Essentials', color: '#db2777' },
  { key: 'Other',          color: '#dc2626' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PAGE_SIZE = 10;

const COLLEGE_SESSIONS = [
  { label: '1st Year', startYear: 2024, endYear: 2025 },
  { label: '2nd Year', startYear: 2025, endYear: 2026 },
  { label: '3rd Year', startYear: 2026, endYear: 2027 },
  { label: 'Last Year', startYear: 2027, endYear: 2028 },
];

const getSessionRange = (label) => {
  const session = COLLEGE_SESSIONS.find(s => s.label === label);
  if (!session) return null;
  return {
    start: new Date(session.startYear, 6, 1),
    end:   new Date(session.endYear,   5, 30),
  };
};

// ─── Monthly Trend Chart (pure SVG) ──────────────────────────────────────────
function MonthlyTrendChart({ entries, monthFilter }) {
  const W = 700, H = 220, PL = 56, PR = 16, PT = 20, PB = 36;
  const cW = W - PL - PR, cH = H - PT - PB;

  // ⚠ All hooks must be declared before any conditional returns
  const [hovered, setHovered] = useState(null);

  const data = useMemo(() => {
    const map = {};
    const isDaily = monthFilter !== 'All';
    entries.forEach(item => {
      const d = new Date(item.date);
      const key = isDaily 
        ? `${d.getFullYear()}-${String(d.getMonth()).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` 
        : `${d.getFullYear()}-${String(d.getMonth()).padStart(2,'0')}`;
      
      if (!map[key]) {
        map[key] = { 
          income: 0, 
          expense: 0, 
          label: isDaily ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : `${MONTHS[d.getMonth()]} ${d.getFullYear()}` 
        };
      }
      map[key].income += Number(item.amount) || 0;
      item.expenses?.forEach(exp => { map[key].expense += Number(exp.amount) || 0; });
    });
    return Object.entries(map).sort(([a],[b]) => a.localeCompare(b)).map(([,v]) => v);
  }, [entries, monthFilter]);

  if (data.length === 0) return (
    <div className="flex items-center justify-center h-40 text-sm" style={{ color: 'var(--text-muted)' }}>
      No data for selected filters
    </div>
  );

  const maxVal = Math.max(...data.flatMap(d => [d.income, d.expense]), 1);
  const xStep = data.length > 1 ? cW / (data.length - 1) : cW;
  const yScale = v => PT + cH - (v / maxVal) * cH;
  const xPos   = i => PL + (data.length > 1 ? i * xStep : cW / 2);

  const toPath = (key) => data.map((d,i) => `${i === 0 ? 'M' : 'L'} ${xPos(i)} ${yScale(d[key])}`).join(' ');
  const toArea = (key) => {
    const last = data.length - 1;
    return `${toPath(key)} L ${xPos(last)} ${H - PB} L ${xPos(0)} ${H - PB} Z`;
  };

  const gridVals = [0, 0.25, 0.5, 0.75, 1].map(f => Math.round(maxVal * f));

  return (
    <div className="relative w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 320 }}>
        <defs>
          <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" stopOpacity="0.25"/>
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0"/>
          </linearGradient>
          <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.2"/>
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0"/>
          </linearGradient>
        </defs>

        {/* Grid */}
        {gridVals.map((v,i) => {
          const y = yScale(v);
          return (
            <g key={i}>
              <line x1={PL} y1={y} x2={W - PR} y2={y} stroke="var(--border)" strokeWidth="1" strokeDasharray="4 3"/>
              <text x={PL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="var(--text-muted)">
                {v >= 1000 ? `${Math.round(v/1000)}k` : v}
              </text>
            </g>
          );
        })}

        {/* Areas */}
        <path d={toArea('income')}  fill="url(#incGrad)"/>
        <path d={toArea('expense')} fill="url(#expGrad)"/>

        {/* Lines */}
        <path d={toPath('income')}  stroke="#22c55e" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        <path d={toPath('expense')} stroke="#ef4444" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round"/>

        {/* Points + hover */}
        {data.map((d, i) => {
          const x = xPos(i);
          const isH = hovered === i;
          return (
            <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} style={{ cursor: 'pointer' }}>
              <rect x={x - 20} y={PT} width={40} height={cH} fill="transparent"/>
              {isH && <line x1={x} y1={PT} x2={x} y2={H - PB} stroke="var(--border)" strokeWidth="1" strokeDasharray="3 2"/>}
              <circle cx={x} cy={yScale(d.income)}  r={isH ? 5 : 4} fill="#22c55e" stroke="#fff" strokeWidth="2"/>
              <circle cx={x} cy={yScale(d.expense)} r={isH ? 5 : 4} fill="#ef4444" stroke="#fff" strokeWidth="2"/>
              {isH && (
                <g>
                  <rect x={Math.min(x - 4, W - 130)} y={PT} width={120} height={52} rx="6" fill="var(--surface)" stroke="var(--border)" strokeWidth="1"/>
                  <text x={Math.min(x - 4, W - 130) + 8} y={PT + 16} fontSize="10" fontWeight="600" fill="var(--text)">{d.label}</text>
                  <text x={Math.min(x - 4, W - 130) + 8} y={PT + 30} fontSize="10" fill="#22c55e">↑ ₹{d.income.toLocaleString()}</text>
                  <text x={Math.min(x - 4, W - 130) + 8} y={PT + 44} fontSize="10" fill="#ef4444">↓ ₹{d.expense.toLocaleString()}</text>
                </g>
              )}
              {data.length <= 8 && (
                <text x={x} y={H - PB + 14} textAnchor="middle" fontSize="9" fill="var(--text-muted)">{d.label}</text>
              )}
            </g>
          );
        })}

        {/* Legend */}
        <g>
          <circle cx={PL} cy={H - 6} r={4} fill="#22c55e"/>
          <text x={PL + 8} y={H - 2} fontSize="10" fill="var(--text-muted)">Income</text>
          <circle cx={PL + 65} cy={H - 6} r={4} fill="#ef4444"/>
          <text x={PL + 73} y={H - 2} fontSize="10" fill="var(--text-muted)">Expenses</text>
        </g>
      </svg>
    </div>
  );
}

// ─── Budget Limits Modal ──────────────────────────────────────────────────────
function BudgetLimitsModal({ limits, onSave, onClose }) {
  const [local, setLocal] = useState({ ...limits });
  return (
    <div className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/50"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-md mx-4 border rounded-2xl shadow-2xl overflow-hidden"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex justify-between items-center px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h2 className="font-bold text-base">Category Spending Limits</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Set ₹ limit per category (0 = no limit)</p>
          </div>
          <button className="w-8 h-8 border rounded-lg text-xl flex items-center justify-center hover:opacity-60"
            style={{ borderColor: 'var(--border)' }} onClick={onClose}>×</button>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="flex items-center gap-3 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: '#16a34a' }}/>
            <span className="text-sm flex-1 font-semibold">Total Income (Target)</span>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--text-muted)' }}>₹</span>
              <input
                type="number" min="0"
                className="border rounded-lg pl-7 pr-3 py-1.5 text-sm w-32 outline-none focus:ring-2 focus:ring-blue-500"
                style={{ borderColor: 'var(--border)', background: 'var(--input-bg)', color: 'var(--text)' }}
                value={local['TOTAL_INCOME'] || ''}
                onChange={e => setLocal(p => ({ ...p, ['TOTAL_INCOME']: Number(e.target.value) }))}
                placeholder="No limit"
              />
            </div>
          </div>
          {CATEGORIES.map(({ key, label, color }) => (
            <div key={key} className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }}/>
              <span className="text-sm flex-1">{label || key}</span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--text-muted)' }}>₹</span>
                <input
                  type="number" min="0"
                  className="border rounded-lg pl-7 pr-3 py-1.5 text-sm w-32 outline-none focus:ring-2 focus:ring-blue-500"
                  style={{ borderColor: 'var(--border)', background: 'var(--input-bg)', color: 'var(--text)' }}
                  value={local[key] || ''}
                  onChange={e => setLocal(p => ({ ...p, [key]: Number(e.target.value) }))}
                  placeholder="No limit"
                />
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <button className="px-4 py-2 rounded-lg text-sm hover:opacity-70 transition-opacity"
            style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }} onClick={onClose}>Cancel</button>
          <button className="px-4 py-2 rounded-lg text-sm bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            onClick={() => { onSave(local); onClose(); }}>Save Limits</button>
        </div>
      </div>
    </div>
  );
}

// ─── Category Details Modal ───────────────────────────────────────────────────
function CategoryDetailsModal({ category, entries, onClose }) {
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
    <div className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/50 p-4"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-2xl max-h-[85vh] border rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex justify-between items-center px-6 py-4 border-b flex-shrink-0" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-3">
            <span className="w-4 h-4 rounded-full" style={{ background: categoryConfig.color }}/>
            <div>
              <h2 className="font-bold text-lg">{categoryConfig.label || categoryConfig.key} Details</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {expenses.length} entries · Total: <span className="font-semibold text-[color:var(--text)]">₹{total.toLocaleString()}</span>
              </p>
            </div>
          </div>
          <button className="w-8 h-8 border rounded-lg text-xl flex items-center justify-center hover:opacity-60"
            style={{ borderColor: 'var(--border)' }} onClick={onClose}>×</button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1">
          {expenses.length > 0 ? (
            <div className="border rounded-xl overflow-hidden" style={{ borderColor: 'var(--border)' }}>
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-gray-50 border-b" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <tr>
                    <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-muted)' }}>Date</th>
                    <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-muted)' }}>Type</th>
                    <th className="px-4 py-3 font-semibold text-xs uppercase" style={{ color: 'var(--text-muted)' }}>From (Income)</th>
                    <th className="px-4 py-3 font-semibold text-xs uppercase text-right" style={{ color: 'var(--text-muted)' }}>Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  {expenses.map((exp, i) => (
                    <tr key={i} className="hover:bg-black/5 transaction-colors">
                      <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>
                        {new Date(exp.date || exp.parentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-3 font-medium">{exp.type || '—'}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>{exp.source}</td>
                      <td className="px-4 py-3 font-semibold text-right">₹{Number(exp.amount).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center" style={{ color: 'var(--text-muted)' }}>
              No expenses recorded for this category in the selected period.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
const Budget = () => {
  const [allEntries, setAllEntries]     = useState([]);
  const [entry, setEntry]               = useState();
  const [id, setId]                     = useState('');
  const [filter, setFilter]             = useState('Bhai');
  const [monthFilter, setMonthFilter]   = useState(String(new Date().getMonth()));
  const [yearFilter, setYearFilter]     = useState(String(new Date().getFullYear()));
  const [sessionFilter, setSessionFilter] = useState('2nd Year');
  const [search, setSearch]             = useState('');
  const [loading, setLoading]           = useState(true);
  const [popup, setPopup]               = useState('');
  const [toastMsg, setToastMsg]         = useState('');
  const [page, setPage]                 = useState(1);
  const [showChart, setShowChart]       = useState(false);
  const [showLimitsModal, setShowLimitsModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [limits, setLimits]             = useState(() => {
    if (typeof window !== 'undefined') {
      try { return JSON.parse(localStorage.getItem('budgetLimits') || '{}'); } catch { return {}; }
    }
    return {};
  });
  const printRef = useRef(null);

  const fetchEntries = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/entries`);
      setAllEntries(res.data);
    } catch (error) {
      console.error('Error fetching entries:', error);
    } finally {
      setTimeout(() => setLoading(false), 200);
    }
  };

  useEffect(() => { fetchEntries(); }, []);

  const onSuccess = (msg) => {
    setToastMsg(msg);
    setPopup('Toast');
    fetchEntries();
  };

  const saveLimits = (newLimits) => {
    setLimits(newLimits);
    localStorage.setItem('budgetLimits', JSON.stringify(newLimits));
  };

  const availableYears = useMemo(() =>
    [...new Set(allEntries.map(item => new Date(item.date).getFullYear()))].sort((a, b) => b - a),
    [allEntries]
  );

  const filteredEntries = useMemo(() => {
    const sessionRange = getSessionRange(sessionFilter);
    return allEntries.filter(item => {
      const date = new Date(item.date);
      const inSession = !sessionRange || (date >= sessionRange.start && date <= sessionRange.end);
      return inSession &&
        (filter === 'All' || item.incomeSource === filter) &&
        (monthFilter === 'All' || date.getMonth() === Number(monthFilter)) &&
        (yearFilter === 'All' || date.getFullYear() === Number(yearFilter)) &&
        (!search || item.incomeSource?.toLowerCase().includes(search.toLowerCase()) || String(item.amount).includes(search));
    });
  }, [filter, monthFilter, yearFilter, sessionFilter, search, allEntries]);

  const stats = useMemo(() => {
    const totalIncome = filteredEntries.reduce((sum, item) => sum + Number(item.amount), 0);
    const cats = Object.fromEntries(CATEGORIES.map(c => [c.key, 0]));
    // count distinct months in filtered data (used to scale monthly limits)
    const distinctMonths = new Set(
      filteredEntries.map(item => {
        const d = new Date(item.date);
        return `${d.getFullYear()}-${d.getMonth()}`;
      })
    );
    const monthCount = monthFilter !== 'All' ? 1 : Math.max(1, distinctMonths.size);
    filteredEntries.forEach(item => {
      item.expenses?.forEach((exp) => {
        if (exp.category in cats) cats[exp.category] += Number(exp.amount) || 0;
      });
    });
    const totalExpense = Object.values(cats).reduce((a, b) => a + b, 0);
    const savings      = totalIncome - totalExpense;
    const savingsPct   = totalIncome > 0 ? Math.max(0, Math.min(100, (savings / totalIncome) * 100)) : 0;
    const pct          = (x) => totalIncome ? `${Math.floor((x / totalIncome) * 100)}%` : '0%';
    return { totalIncome, totalExpense, savings, savingsPct, cats, pct, monthCount };
  }, [filteredEntries, monthFilter]);

  // ── Export helpers ──────────────────────────────────────────────────────────
  const exportCSV = () => {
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

  const exportPDF = () => {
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

  const exportDetailedPDF = () => {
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
  const totalPages   = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const pagedEntries = filteredEntries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const inputCls     = 'border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500';

  if (loading) return <BudgetSkeleton />;

  const popupComponents = {
    AddEntry:    <AddEntry    setPopup={setPopup} onSuccess={onSuccess} />,
    View:        <ViewEntry   setPopup={setPopup} entry={entry} setId={setId} />,
    EditEntry:   <EditEntry   setPopup={setPopup} id={id} setId={setId} onSuccess={onSuccess} entry={entry} />,
    DeleteEntry: <DeleteEntry setPopup={setPopup} id={id} setId={setId} onSuccess={onSuccess} />,
    Toast:       <Toast       setPopup={setPopup} toastMsg={toastMsg} />,
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <PageHeader title="Budget Management">
          <div className="flex gap-2 flex-wrap">
            <button
              className="px-3 py-2 rounded-lg text-sm border transition-colors hover:opacity-70 flex items-center gap-1.5"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              onClick={() => setShowLimitsModal(true)}
            >
              🎯 Set Limits
            </button>
            <button
              className="px-3 py-2 rounded-lg text-sm border transition-colors hover:opacity-70 flex items-center gap-1.5"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              onClick={exportCSV}
            >
              ⬇ CSV
            </button>
            <button
              className="px-3 py-2 rounded-lg text-sm border transition-colors hover:opacity-70 flex items-center gap-1.5"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              onClick={exportPDF}
            >
              ⬇ PDF
            </button>
            <button
              className="px-3 py-2 rounded-lg text-sm border transition-colors hover:opacity-70 flex items-center gap-1.5"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              onClick={exportDetailedPDF}
            >
              ⬇ PDF (Full)
            </button>
            <button
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm transition-colors cursor-pointer"
              onClick={() => setPopup('AddEntry')}
            >
              + Add Entry
            </button>
          </div>
        </PageHeader>
      </div>

      {popupComponents[popup]}
      {showLimitsModal && (
        <BudgetLimitsModal limits={limits} onSave={saveLimits} onClose={() => setShowLimitsModal(false)} />
      )}
      {selectedCategory && (
        <CategoryDetailsModal category={selectedCategory} entries={filteredEntries} onClose={() => setSelectedCategory(null)} />
      )}

      {/* ── PDF print area starts here ── */}
      <div ref={printRef}>

        {/* Summary Cards */}
        <div className="flex flex-wrap gap-4 mb-6">
          {/* Total Income */}
          {(() => {
            const monthlyLimit = limits['TOTAL_INCOME'] || 0;
            const effectiveLimit = monthlyLimit > 0 ? monthlyLimit * stats.monthCount : 0;
            const pct = effectiveLimit > 0 ? Math.min(100, (stats.totalIncome / effectiveLimit) * 100) : 100;
            const over = effectiveLimit > 0 && stats.totalIncome > effectiveLimit;
            const nearLimit = effectiveLimit > 0 && !over && stats.totalIncome >= effectiveLimit * 0.8;
            
            return (
              <div className="min-w-fit w-44 border-2 p-5 rounded-xl shadow-sm relative" style={{ borderColor: over ? '#dc2626' : nearLimit ? '#f59e0b' : '#16a34a', background: 'var(--surface)' }}>
                {over && <span className="absolute top-2 right-2 text-xs font-bold text-red-500">⚠ Over!</span>}
                {nearLimit && !over && <span className="absolute top-2 right-2 text-xs font-bold text-amber-500">⚡ Near</span>}
                <h3 className="text-xs font-medium mb-2 pr-10" style={{ color: 'var(--text-muted)' }}>
                  Total Income
                  {effectiveLimit > 0 && (
                    <span className="ml-1 opacity-60">
                      / ₹{effectiveLimit.toLocaleString()}
                      {stats.monthCount > 1 && <span className="ml-0.5 text-xs">({stats.monthCount}mo)</span>}
                    </span>
                  )}
                </h3>
                <p className="text-2xl font-bold" style={{ color: over ? '#dc2626' : nearLimit ? '#f59e0b' : '#16a34a' }}>₹{stats.totalIncome.toLocaleString()}</p>
                <div className="w-full rounded-full h-1 mt-3" style={{ background: 'var(--surface-muted)' }}>
                  <div className="h-1 rounded-full transition-all" style={{ width: `${pct}%`, background: over ? '#dc2626' : nearLimit ? '#f59e0b' : '#16a34a' }} />
                </div>
              </div>
            );
          })()}

          {/* Total Expenses */}
          <div className="min-w-fit w-44 border-2 border-red-500 p-5 rounded-xl shadow-sm" style={{ background: 'var(--surface)' }}>
            <h3 className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Total Spent</h3>
            <p className="text-2xl font-bold text-red-500">₹{stats.totalExpense.toLocaleString()}</p>
            <div className="w-full rounded-full h-1 mt-3" style={{ background: 'var(--surface-muted)' }}>
              <div className="h-1 rounded-full bg-red-500" style={{ width: stats.totalIncome > 0 ? `${Math.min(100, (stats.totalExpense / stats.totalIncome) * 100)}%` : '0%' }} />
            </div>
          </div>

          {/* Savings */}
          <div
            className="min-w-fit w-44 border-2 p-5 rounded-xl shadow-sm"
            style={{ borderColor: stats.savings >= 0 ? '#16a34a' : '#dc2626', background: 'var(--surface)' }}
          >
            <h3 className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
              Net Savings
              <span className="ml-1 px-1.5 py-0.5 rounded text-xs font-semibold"
                style={{ background: stats.savings >= 0 ? '#dcfce7' : '#fee2e2', color: stats.savings >= 0 ? '#16a34a' : '#dc2626' }}>
                {stats.savings >= 0 ? `${Math.round(stats.savingsPct)}% saved` : 'Over budget'}
              </span>
            </h3>
            <p className="text-2xl font-bold" style={{ color: stats.savings >= 0 ? '#16a34a' : '#dc2626' }}>
              ₹{Math.abs(stats.savings).toLocaleString()}
            </p>
            <div className="w-full rounded-full h-1 mt-3" style={{ background: 'var(--surface-muted)' }}>
              <div className="h-1 rounded-full transition-all" style={{ width: `${stats.savingsPct}%`, background: stats.savings >= 0 ? '#16a34a' : '#dc2626' }} />
            </div>
          </div>

          {/* Category cards with limit warnings */}
          {CATEGORIES.map(({ key, label, color }) => {
            const spent         = stats.cats[key];
            const monthlyLimit  = limits[key] || 0;
            // scale monthly limit by number of months in view so warnings are always accurate
            const effectiveLimit = monthlyLimit > 0 ? monthlyLimit * stats.monthCount : 0;
            const over      = effectiveLimit > 0 && spent > effectiveLimit;
            const nearLimit = effectiveLimit > 0 && !over && spent >= effectiveLimit * 0.8;
            const barPct    = effectiveLimit > 0
              ? Math.min(100, (spent / effectiveLimit) * 100)
              : (stats.totalIncome > 0 ? Math.min(100, (spent / stats.totalIncome) * 100) : 0);
            return (
              <div
                key={key}
                onClick={() => setSelectedCategory(key)}
                className="min-w-fit w-44 border-2 p-5 rounded-xl shadow-sm relative cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all group"
                style={{ borderColor: over ? '#dc2626' : nearLimit ? '#f59e0b' : color, background: 'var(--surface)' }}
              >
                {/* Visual affordance for clicking */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">View</span>
                </div>
                {over     && <span className="absolute top-2 right-2 text-xs font-bold text-red-500">⚠ Over!</span>}
                {nearLimit && !over && <span className="absolute top-2 right-2 text-xs font-bold text-amber-500">⚡ Near</span>}
                <h3 className="text-xs font-medium mb-1 pr-10" style={{ color: 'var(--text-muted)' }}>
                  {label || key}
                  {effectiveLimit > 0 && (
                    <span className="ml-1 opacity-60">
                      / ₹{effectiveLimit.toLocaleString()}
                      {stats.monthCount > 1 && <span className="ml-0.5 text-xs">({stats.monthCount}mo)</span>}
                    </span>
                  )}
                </h3>
                <p className="text-2xl font-bold">₹{spent.toLocaleString()}</p>
                <div className="w-full rounded-full h-1 mt-3" style={{ background: 'var(--surface-muted)' }}>
                  <div className="h-1 rounded-full transition-all" style={{ width: `${barPct}%`, background: over ? '#dc2626' : nearLimit ? '#f59e0b' : color }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Monthly Trend Chart */}
        <div className="rounded-xl border mb-5 overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex justify-between items-center px-5 py-3.5 border-b" style={{ borderColor: 'var(--border)' }}>
            <h2 className="font-semibold text-sm">{monthFilter !== 'All' ? 'Daily' : 'Monthly'} Income vs Expenses</h2>
            <button
              className="text-xs px-3 py-1 rounded-lg border transition-colors hover:opacity-70"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              onClick={() => setShowChart(p => !p)}
            >
              {showChart ? 'Hide' : 'Show'} Chart
            </button>
          </div>
          {showChart && (
            <div className="px-4 py-4">
              <MonthlyTrendChart entries={filteredEntries} monthFilter={monthFilter} />
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="p-4 rounded-xl border mb-5 flex gap-3 flex-wrap items-center" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <input
            type="text"
            placeholder="Search by source or amount"
            className={`${inputCls} min-w-52`}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          <select className={inputCls} onChange={(e) => { setSessionFilter(e.target.value); setPage(1); }} value={sessionFilter}>
            <option value="All">All Sessions</option>
            {COLLEGE_SESSIONS.map(s => (
              <option key={s.label} value={s.label}>
                {s.label} ({s.startYear} Jul – {s.endYear} Jun)
              </option>
            ))}
          </select>
          <select className={inputCls} onChange={(e) => { setYearFilter(e.target.value); setPage(1); }} value={yearFilter}>
            <option value="All">Year</option>
            {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select className={inputCls} onChange={(e) => { setMonthFilter(e.target.value); setPage(1); }} value={monthFilter}>
            <option value="All">Month</option>
            {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
          <select className={inputCls} onChange={(e) => { setFilter(e.target.value); setPage(1); }} value={filter}>
            <option value="All">Source</option>
            {['Bhai', 'Papa', 'Renu', 'Sister'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {(search || filter !== 'All' || monthFilter !== 'All' || yearFilter !== 'All' || sessionFilter !== 'All') && (
            <button
              className="px-3 py-2 rounded-lg text-sm transition-colors hover:opacity-70"
              style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
              onClick={() => { setSearch(''); setFilter('All'); setMonthFilter('All'); setYearFilter('All'); setSessionFilter('All'); setPage(1); }}
            >
              ✕ Clear
            </button>
          )}
        </div>

        {/* Table */}
        <div className="rounded-xl border overflow-hidden mb-5" style={{ borderColor: 'var(--border)' }}>
          <table className="w-full">
            <thead style={{ borderBottom: `1px solid var(--border)`, background: 'var(--surface-muted)' }}>
              <tr>
                {['Sr.', 'Date', 'Amount', 'Income Source'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pagedEntries.length ? pagedEntries.map((value, index) => (
                <tr
                  key={value._id}
                  className="cursor-pointer transition-colors"
                  style={{ borderBottom: `1px solid var(--border)` }}
                  onClick={() => { setEntry(value); setPopup('View'); }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-muted)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <td className="px-6 py-4 font-medium">{(page - 1) * PAGE_SIZE + index + 1}</td>
                  <td className="px-6 py-4">{new Date(value.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td className="px-6 py-4 font-medium text-green-600">₹{value.amount}</td>
                  <td className="px-6 py-4">{value.incomeSource}</td>
                </tr>
              )) : (
                <tr><td colSpan={4} className="px-6 py-8 text-center" style={{ color: 'var(--text-muted)' }}>No data found</td></tr>
              )}
            </tbody>
          </table>
        </div>

      </div>{/* end printRef */}

      {/* Pagination */}
      <div className="flex justify-between items-center">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Showing {filteredEntries.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredEntries.length)} of {filteredEntries.length} entries
        </p>
        <div className="flex gap-1">
          <button
            className="px-3 py-1.5 border rounded-lg text-sm disabled:opacity-40 transition-colors hover:opacity-70"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => setPage(p => p - 1)}
            disabled={page === 1}
          >Prev</button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              className={`px-3 py-1.5 border rounded-lg text-sm transition-colors ${page === i + 1 ? 'bg-blue-600 text-white border-blue-600' : 'hover:opacity-70'}`}
              style={page !== i + 1 ? { borderColor: 'var(--border)' } : {}}
              onClick={() => setPage(i + 1)}
            >{i + 1}</button>
          ))}
          <button
            className="px-3 py-1.5 border rounded-lg text-sm disabled:opacity-40 transition-colors hover:opacity-70"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => setPage(p => p + 1)}
            disabled={page === totalPages}
          >Next</button>
        </div>
      </div>
    </div>
  );
};

export default Budget;
