'use client';

import { X } from 'lucide-react';
import { COLLEGE_SESSIONS, MONTHS } from '../constants';

export default function BudgetFilters({
  search,
  setSearch,
  filter,
  setFilter,
  monthFilter,
  setMonthFilter,
  yearFilter,
  setYearFilter,
  sessionFilter,
  setSessionFilter,
  setPage,
  availableYears
}) {
  const inputCls = 'border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-neutral-400';

  const isFiltered = search || filter !== 'All' || monthFilter !== 'All' || yearFilter !== 'All' || sessionFilter !== 'All';

  const clearAllFilters = () => {
    setSearch('');
    setFilter('All');
    setMonthFilter('All');
    setYearFilter('All');
    setSessionFilter('All');
    setPage(1);
  };

  return (
    <div
      className="p-4 rounded-xl border mb-5 flex gap-3 flex-wrap items-center"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <input
        type="text"
        placeholder="Search by source or amount"
        className={`${inputCls} min-w-52`}
        style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
      />

      <select
        className={inputCls}
        style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
        onChange={(e) => { setSessionFilter(e.target.value); setPage(1); }}
        value={sessionFilter}
      >
        <option value="All">All Sessions</option>
        {COLLEGE_SESSIONS.map(s => (
          <option key={s.label} value={s.label}>
            {s.label}
          </option>
        ))}
      </select>

      <select
        className={inputCls}
        style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
        onChange={(e) => { setYearFilter(e.target.value); setPage(1); }}
        value={yearFilter}
      >
        <option value="All">Year</option>
        {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
      </select>

      <select
        className={inputCls}
        style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
        onChange={(e) => { setMonthFilter(e.target.value); setPage(1); }}
        value={monthFilter}
      >
        <option value="All">Month</option>
        {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
      </select>

      <select
        className={inputCls}
        style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
        onChange={(e) => { setFilter(e.target.value); setPage(1); }}
        value={filter}
      >
        <option value="All">All Sources</option>
        {['Bhai', 'Papa', 'Renu', 'Sister', 'Student Loan', 'TVS Loan'].map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      {isFiltered && (
        <button
          className="px-3 py-2 rounded-lg text-sm transition-colors hover:opacity-70 flex items-center gap-1 cursor-pointer"
          style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
          onClick={clearAllFilters}
        >
          <X size={14} />
          <span>Clear</span>
        </button>
      )}
    </div>
  );
}
