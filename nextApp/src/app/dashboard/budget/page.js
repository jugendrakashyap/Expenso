'use client';
import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import dynamic from 'next/dynamic';
import PageHeader from '@/components/PageHeader';
import { BudgetSkeleton } from '@/components/Skeleton';

const Toast = dynamic(() => import('@/components/Toast'));
const AddEntry = dynamic(() => import('@/components/AddEntry'));
const ViewEntry = dynamic(() => import('@/components/ViewEntry'));
const EditEntry = dynamic(() => import('@/components/EditEntry'));
const DeleteEntry = dynamic(() => import('@/components/DeleteEntry'));

const CATEGORIES = [
  { key: 'Petrol', color: '#ca8a04' },
  { key: 'Ration', color: '#ea580c' },
  { key: 'Home Rent', label: 'Home Rent', color: '#9333ea' },
  { key: 'Home Essentials', label: 'Essentials', color: '#db2777' },
  { key: 'Other', color: '#dc2626' },
];

const MONTHS = ['Jan', 'Feb', 'March', 'April', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
const PAGE_SIZE = 10;

const Budget = () => {
  const [allEntries, setAllEntries] = useState([]);
  const [entry, setEntry] = useState();
  const [id, setId] = useState('');
  const [filter, setFilter] = useState('All');
  const [monthFilter, setMonthFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [page, setPage] = useState(1);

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

  const availableYears = useMemo(() =>
    [...new Set(allEntries.map(item => new Date(item.date).getFullYear()))].sort((a, b) => b - a),
    [allEntries]
  );

  const filteredEntries = useMemo(() => allEntries.filter(item => {
    const date = new Date(item.date);
    return (filter === 'All' || item.incomeSource === filter) &&
      (monthFilter === 'All' || date.getMonth() === Number(monthFilter)) &&
      (yearFilter === 'All' || date.getFullYear() === Number(yearFilter)) &&
      (!search || item.incomeSource?.toLowerCase().includes(search.toLowerCase()) || String(item.amount).includes(search));
  }), [filter, monthFilter, yearFilter, search, allEntries]);

  const stats = useMemo(() => {
    const total = filteredEntries.reduce((sum, item) => sum + Number(item.amount), 0);
    const cats = Object.fromEntries(CATEGORIES.map(c => [c.key, 0]));
    filteredEntries.forEach(item => {
      item.expenses?.forEach((exp) => {
        if (exp.category in cats) cats[exp.category] += Number(exp.amount) || 0;
      });
    });
    const pct = (x) => total ? `${Math.floor((x / total) * 100)}%` : '0%';
    return { total, cats, pct };
  }, [filteredEntries]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const pagedEntries = filteredEntries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const inputCls = "border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

  if (loading) return <BudgetSkeleton />;

  const popupComponents = {
    AddEntry: <AddEntry setPopup={setPopup} onSuccess={onSuccess} />,
    View: <ViewEntry setPopup={setPopup} entry={entry} setId={setId} />,
    EditEntry: <EditEntry setPopup={setPopup} id={id} setId={setId} onSuccess={onSuccess} entry={entry} />,
    DeleteEntry: <DeleteEntry setPopup={setPopup} id={id} setId={setId} onSuccess={onSuccess} />,
    Toast: <Toast setPopup={setPopup} toastMsg={toastMsg} />,
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <PageHeader title="Budget Management">
          <button
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm transition-colors cursor-pointer"
            onClick={() => setPopup('AddEntry')}
          >
            + Add Entry
          </button>
        </PageHeader>
      </div>

      {popupComponents[popup]}

      {/* Summary Cards */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="min-w-fit w-40 border-2 border-green-600 p-5 rounded-xl shadow-sm" style={{ background: 'var(--surface)' }}>
          <h3 className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Total Income</h3>
          <p className="text-2xl font-bold">₹{stats.total}</p>
          <div className="w-full rounded-full h-1 mt-3" style={{ background: 'var(--surface-muted)' }}>
            <div className="bg-green-600 h-1 rounded-full w-full" />
          </div>
        </div>
        {CATEGORIES.map(({ key, label, color }) => (
          <div key={key} className="min-w-fit w-40 border-2 p-5 rounded-xl shadow-sm" style={{ borderColor: color, background: 'var(--surface)' }}>
            <h3 className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>{label || key} · {stats.pct(stats.cats[key])}</h3>
            <p className="text-2xl font-bold">₹{stats.cats[key]}</p>
            <div className="w-full rounded-full h-1 mt-3" style={{ background: 'var(--surface-muted)' }}>
              <div className="h-1 rounded-full" style={{ width: stats.pct(stats.cats[key]), background: color }} />
            </div>
          </div>
        ))}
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
        {(search || filter !== 'All' || monthFilter !== 'All' || yearFilter !== 'All') && (
          <button
            className="px-3 py-2 rounded-lg text-sm transition-colors hover:opacity-70"
            style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
            onClick={() => { setSearch(''); setFilter('All'); setMonthFilter('All'); setYearFilter('All'); setPage(1); }}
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
