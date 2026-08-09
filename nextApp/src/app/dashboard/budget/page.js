'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import dynamic from 'next/dynamic';
import PageHeader from '@/components/PageHeader';
import { BudgetSkeleton } from '@/components/Skeleton';
import { exportPDF } from '@/utils/budget/pdfExport';
import { exportDetailedPDF } from '@/utils/budget/detailedPdfExport';
import { exportCSV } from '@/utils/budget/csvExport';
import { useSession } from 'next-auth/react';
import { Download, Plus, SlidersHorizontal, AlertTriangle, Zap, FileSpreadsheet, FileText, X } from 'lucide-react';

const Toast = dynamic(() => import('@/components/Toast'));
const AddEntry = dynamic(() => import('@/app/dashboard/budget/actions/AddEntry'));
const ViewEntry = dynamic(() => import('@/app/dashboard/budget/actions/ViewEntry'));
const EditEntry = dynamic(() => import('@/app/dashboard/budget/actions/EditEntry'));
const DeleteEntry = dynamic(() => import('@/app/dashboard/budget/actions/DeleteEntry'));

const MonthlyTrendChart = dynamic(() => import('@/app/dashboard/budget/modals/MonthlyTrendChart'));
const BudgetLimits = dynamic(() => import('@/app/dashboard/budget/modals/BudgetLimits'));

const CATEGORIES = [
  { key: 'Petrol', color: '#ca8a04' },
  { key: 'Ration', color: '#ea580c' },
  { key: 'Home Rent', color: '#9333ea' },
  { key: 'Home Essentials', label: 'Essentials', color: '#db2777' },
  { key: 'Other', color: '#dc2626' },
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
    end: new Date(session.endYear, 5, 30),
  };
};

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
            <span className="w-4 h-4 rounded-full" style={{ background: categoryConfig.color }} />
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
  const [allEntries, setAllEntries] = useState([]);
  const [entry, setEntry] = useState();
  const [id, setId] = useState('');
  const [filter, setFilter] = useState('All');
  const [monthFilter, setMonthFilter] = useState(String(new Date().getMonth()));
  const [yearFilter, setYearFilter] = useState(String(new Date().getFullYear()));
  const [sessionFilter, setSessionFilter] = useState('3rd Year');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [page, setPage] = useState(1);
  const [showChart, setShowChart] = useState(false);
  const [showLimitsModal, setShowLimitsModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [limits, setLimits] = useState(() => {
    if (typeof window !== 'undefined') {
      try { return JSON.parse(localStorage.getItem('budgetLimits') || '{}'); } catch { return {}; }
    }
    return {};
  });
  const printRef = useRef(null);

  const { data: session } = useSession();

  const getHeaders = () => {
    let token = session?.appToken || session?.accessToken || null;
    if (!token && typeof window !== 'undefined') {
        token = localStorage.getItem('token');
    }
    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
  };

  const fetchEntries = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/entries`, getHeaders());
      setAllEntries(res.data);
    } catch (error) {
      console.error('Error fetching entries:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEntries(); }, [session]);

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
    const savings = totalIncome - totalExpense;
    const savingsPct = totalIncome > 0 ? Math.max(0, Math.min(100, (savings / totalIncome) * 100)) : 0;
    const pct = (x) => totalIncome ? `${Math.floor((x / totalIncome) * 100)}%` : '0%';
    return { totalIncome, totalExpense, savings, savingsPct, cats, pct, monthCount };
  }, [filteredEntries, monthFilter]);

  // ── Export helpers ──────────────────────────────────────────────────────────

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const pagedEntries = filteredEntries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const inputCls = 'border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500';

  if (loading) return <BudgetSkeleton />;

  const popupComponents = {
    AddEntry: <AddEntry setPopup={setPopup} onSuccess={onSuccess} getHeaders={getHeaders} />,
    View: <ViewEntry setPopup={setPopup} entry={entry} setId={setId} />,
    EditEntry: <EditEntry setPopup={setPopup} id={id} setId={setId} onSuccess={onSuccess} entry={entry} getHeaders={getHeaders} />,
    DeleteEntry: <DeleteEntry setPopup={setPopup} id={id} setId={setId} onSuccess={onSuccess} getHeaders={getHeaders} />,
    Toast: <Toast setPopup={setPopup} toastMsg={toastMsg} />,
  };

  return (
    <div className="">
      {/* Header */}
      <PageHeader title="Budget Management">
        <div className="flex gap-2 flex-wrap items-center">
          <button
            className="px-3 py-2 rounded-lg text-sm border transition-colors hover:opacity-70 flex items-center gap-1.5 cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            onClick={() => setShowLimitsModal(true)}
          >
            <SlidersHorizontal size={14} />
            <span>Set Limits</span>
          </button>
          <button
            className="px-3 py-2 rounded-lg text-sm border transition-colors hover:opacity-70 flex items-center gap-1.5 cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            onClick={() => exportCSV({ filteredEntries, sessionFilter })}
          >
            <FileSpreadsheet size={14} />
            <span>CSV</span>
          </button>
          <button
            className="px-3 py-2 rounded-lg text-sm border transition-colors hover:opacity-70 flex items-center gap-1.5 cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            onClick={() => exportPDF({ sessionFilter, yearFilter, monthFilter, MONTHS, CATEGORIES, stats, limits, filteredEntries })}
          >
            <Download size={14} />
            <span>PDF</span>
          </button>
          <button
            className="px-3 py-2 rounded-lg text-sm border transition-colors hover:opacity-70 flex items-center gap-1.5 cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            onClick={() => exportDetailedPDF({ sessionFilter, yearFilter, monthFilter, MONTHS, CATEGORIES, stats, filteredEntries })}
          >
            <FileText size={14} />
            <span>PDF (Full)</span>
          </button>
          <button
            className="px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer hover:opacity-90 shadow-xs flex items-center gap-1.5"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
            onClick={() => setPopup('AddEntry')}
          >
            <Plus size={15} />
            <span>Add Entry</span>
          </button>
        </div>
      </PageHeader>

      <div className='px-2 lg:px-6 py-2 lg:py-4'>
        {popupComponents[popup]}
        {showLimitsModal && (
          <BudgetLimits limits={limits} onSave={saveLimits} onClose={() => setShowLimitsModal(false)} />
        )}
        {selectedCategory && (
          <CategoryDetailsModal category={selectedCategory} entries={filteredEntries} onClose={() => setSelectedCategory(null)} />
        )}

        {/* ── PDF print area starts here ── */}
        <div ref={printRef} className="space-y-4">

          {/* 1. Main Financial Summary Card (Compact 3-Column Grid) */}
          {(() => {
            const monthlyLimit = limits['TOTAL_INCOME'] || 0;
            const effectiveLimit = monthlyLimit > 0 ? monthlyLimit * stats.monthCount : 0;
            const over = effectiveLimit > 0 && stats.totalIncome > effectiveLimit;
            const nearLimit = effectiveLimit > 0 && !over && stats.totalIncome >= effectiveLimit * 0.8;
            const spentPct = stats.totalIncome > 0 ? Math.min(100, (stats.totalExpense / stats.totalIncome) * 100) : 0;
            const isPositiveSavings = stats.savings >= 0;

            return (
              <div
                className="w-full border p-3.5 sm:p-4 rounded-xl shadow-2xs relative flex flex-col justify-between transition-all"
                style={{
                  borderColor: over ? '#dc2626' : nearLimit ? '#f59e0b' : 'var(--border)',
                  background: 'var(--surface)'
                }}
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-0 divide-y md:divide-y-0 md:divide-x" style={{ borderColor: 'var(--border)' }}>
                  {/* 1. Income Column */}
                  <div className="md:pr-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                        Total Income
                      </h3>
                      {over && <span className="text-[9px] font-bold text-red-500 flex items-center gap-0.5"><AlertTriangle size={10} /> Over</span>}
                      {nearLimit && !over && <span className="text-[9px] font-bold text-amber-500 flex items-center gap-0.5"><Zap size={10} /> Near</span>}
                    </div>
                    <div>
                      <p className="text-xl sm:text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                        ₹{stats.totalIncome.toLocaleString()}
                      </p>
                      <p className="text-[10px] mt-0.5 font-medium opacity-60" style={{ color: 'var(--text-muted)' }}>
                        {effectiveLimit > 0 ? `Target: ₹${effectiveLimit.toLocaleString()}${stats.monthCount > 1 ? ` (${stats.monthCount}mo)` : ''}` : 'No limit set'}
                      </p>
                    </div>
                  </div>

                  {/* 2. Spent Column */}
                  <div className="pt-2 md:pt-0 md:px-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                        Total Spent
                      </h3>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                        style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
                      >
                        {stats.totalIncome > 0 ? `${Math.round(spentPct)}%` : '0%'}
                      </span>
                    </div>
                    <div>
                      <p className="text-xl sm:text-2xl font-bold tracking-tight text-rose-500 dark:text-rose-400">
                        ₹{stats.totalExpense.toLocaleString()}
                      </p>
                      <p className="text-[10px] mt-0.5 font-medium" style={{ color: 'var(--text-muted)' }}>
                        Across {filteredEntries.length} transactions
                      </p>
                    </div>
                  </div>

                  {/* 3. Net Savings Column */}
                  <div className="pt-2 md:pt-0 md:pl-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                        Net Savings
                      </h3>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                        style={{
                          background: isPositiveSavings ? 'rgba(22, 163, 74, 0.12)' : 'rgba(220, 38, 38, 0.12)',
                          color: isPositiveSavings ? '#16a34a' : '#dc2626'
                        }}
                      >
                        {isPositiveSavings ? `${Math.round(stats.savingsPct)}% saved` : 'Deficit'}
                      </span>
                    </div>
                    <div>
                      <p
                        className="text-xl sm:text-2xl font-bold tracking-tight"
                        style={{ color: isPositiveSavings ? '#16a34a' : '#dc2626' }}
                      >
                        ₹{Math.abs(stats.savings).toLocaleString()}
                      </p>
                      <p className="text-[10px] mt-0.5 font-medium" style={{ color: 'var(--text-muted)' }}>
                        {isPositiveSavings ? 'Remaining balance' : 'Budget deficit'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Full-width visual spend progress bar */}
                <div className="w-full rounded-full h-1.5 mt-3 overflow-hidden" style={{ background: 'var(--surface-muted)' }}>
                  <div
                    className="h-1.5 rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: `${spentPct}%`,
                      background: spentPct > 90 ? '#dc2626' : spentPct > 75 ? '#f59e0b' : '#16a34a'
                    }}
                  />
                </div>
              </div>
            );
          })()}

          {/* 2. Expense Category Breakdown Cards (Compact 5-Column Grid) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
            {CATEGORIES.map(({ key, label, color }) => {
              const spent = stats.cats[key];
              const monthlyLimit = limits[key] || 0;
              const effectiveLimit = monthlyLimit > 0 ? monthlyLimit * stats.monthCount : 0;
              const over = effectiveLimit > 0 && spent > effectiveLimit;
              const nearLimit = effectiveLimit > 0 && !over && spent >= effectiveLimit * 0.8;
              const barPct = effectiveLimit > 0
                ? Math.min(100, (spent / effectiveLimit) * 100)
                : (stats.totalIncome > 0 ? Math.min(100, (spent / stats.totalIncome) * 100) : 0);

              return (
                <div
                  key={key}
                  onClick={() => setSelectedCategory(key)}
                  className="w-full flex flex-col justify-between p-3 sm:p-3.5 rounded-xl border shadow-2xs relative cursor-pointer hover:-translate-y-0.5 hover:shadow-xs transition-all group"
                  style={{
                    borderColor: over ? '#dc2626' : nearLimit ? '#f59e0b' : color,
                    background: 'var(--surface)'
                  }}
                >
                  <div className="flex items-start justify-between gap-1 mb-1.5">
                    <h3 className="text-xs font-semibold truncate" style={{ color: 'var(--text-muted)' }}>
                      {label || key}
                    </h3>
                    {over && <span className="text-[9px] font-bold text-red-500 flex items-center gap-0.5 shrink-0"><AlertTriangle size={9} /> Over</span>}
                    {nearLimit && !over && <span className="text-[9px] font-bold text-amber-500 flex items-center gap-0.5 shrink-0"><Zap size={9} /> Near</span>}
                  </div>

                  <div>
                    <p className="text-lg sm:text-xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
                      ₹{spent.toLocaleString()}
                    </p>
                    <p className="text-[10px] mt-0.5 truncate opacity-60" style={{ color: 'var(--text-muted)' }}>
                      {effectiveLimit > 0 ? `Limit: ₹${effectiveLimit.toLocaleString()}` : 'No limit'}
                    </p>
                  </div>

                  <div className="w-full rounded-full h-1 mt-2.5 overflow-hidden" style={{ background: 'var(--surface-muted)' }}>
                    <div
                      className="h-1 rounded-full transition-all duration-500"
                      style={{
                        width: `${barPct}%`,
                        background: over ? '#dc2626' : nearLimit ? '#f59e0b' : color
                      }}
                    />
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
                  {s.label}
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
              <option value="All">All</option>
              {['Bhai', 'Papa', 'Renu', 'Sister'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            {(search || filter !== 'All' || monthFilter !== 'All' || yearFilter !== 'All' || sessionFilter !== 'All') && (
              <button
                className="px-3 py-2 rounded-lg text-sm transition-colors hover:opacity-70 flex items-center gap-1 cursor-pointer"
                style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
                onClick={() => { setSearch(''); setFilter('All'); setMonthFilter('All'); setYearFilter('All'); setSessionFilter('All'); setPage(1); }}
              >
                <X size={14} />
                <span>Clear</span>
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
                className={`px-3 py-1.5 border rounded-lg text-sm font-medium transition-colors ${page === i + 1 ? 'shadow-xs' : 'hover:opacity-70'}`}
                style={page === i + 1 ? { background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--text)' } : { borderColor: 'var(--border)' }}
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
    </div>
  );
};

export default Budget;
