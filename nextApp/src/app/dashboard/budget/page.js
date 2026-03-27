'use client';
import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Toast from '@/components/Toast';
import AddEntry from '@/components/AddEntry';
import ViewEntry from '@/components/ViewEntry';
import EditEntry from '@/components/EditEntry';
import DeleteEntry from '@/components/DeleteEntry';
import BudgetSummaryCard from '@/components/BudgetSummaryCard';

const CATEGORIES = [
  { key: 'Petrol', color: 'yellow' },
  { key: 'Ration', color: 'orange' },
  { key: 'Home Rent', label: 'Home Rent', color: 'purple' },
  { key: 'Home Essentials', label: 'Essentials', color: 'pink' },
  { key: 'Other', color: 'red' },
];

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

  const availableYears = useMemo(() => {
    const years = [...new Set(allEntries.map(item => new Date(item.date).getFullYear()))].sort((a, b) => b - a);
    return years;
  }, [allEntries]);

  const filteredEntries = useMemo(() => {
    return allEntries.filter(item => {
      const date = new Date(item.date);
      const matchesSource = filter === 'All' || item.incomeSource === filter;
      const matchesMonth = monthFilter === 'All' || date.getMonth() === Number(monthFilter);
      const matchesYear = yearFilter === 'All' || date.getFullYear() === Number(yearFilter);
      const matchesSearch = !search || item.incomeSource?.toLowerCase().includes(search.toLowerCase()) ||
        String(item.amount).includes(search);
      return matchesSource && matchesMonth && matchesYear && matchesSearch;
    });
  }, [filter, monthFilter, yearFilter, search, allEntries]);

  const stats = useMemo(() => {
    const total = filteredEntries.reduce((sum, item) => sum + Number(item.amount), 0);
    const cats = Object.fromEntries(CATEGORIES.map(c => [c.key, 0]));
    filteredEntries.forEach(item => {
      item.expenseCategories.forEach((cat, i) => {
        if (cat in cats) cats[cat] += Number(item.expenses[i]) || 0;
      });
    });
    const pct = (x) => total ? `${Math.floor((x / total) * 100)}%` : '0%';
    return { total, cats, pct };
  }, [filteredEntries]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const pagedEntries = filteredEntries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const popupComponents = {
    AddEntry: <AddEntry setPopup={setPopup} onSuccess={onSuccess} />,
    View: <ViewEntry setPopup={setPopup} entry={entry} setId={setId} />,
    EditEntry: <EditEntry setPopup={setPopup} id={id} setId={setId} onSuccess={onSuccess} entry={entry} />,
    DeleteEntry: <DeleteEntry setPopup={setPopup} id={id} setId={setId} onSuccess={onSuccess} />,
    Toast: <Toast setPopup={setPopup} toastMsg={toastMsg} />,
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Budget Management</h1>
        <button
          className="px-4 py-2 rounded-lg bg-blue-600 text-white cursor-pointer"
          onClick={() => setPopup('AddEntry')}
        >
          Add Entry
        </button>
      </div>

      {popupComponents[popup]}

      {/* Summary Cards */}
      <div className="flex flex-wrap gap-5 mb-4">
        <div className="min-w-fit w-40 border-2 border-green-600 p-6 rounded-lg shadow-xl">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Total Income</h3>
          <p className="text-2xl font-bold">₹{stats.total}</p>
          <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
            <div className="bg-green-600 h-1 rounded-full w-full"></div>
          </div>
        </div>
        {CATEGORIES.map(({ key, label, color }) => (
          <div key={key} className={`min-w-fit w-40 border-2 border-${color}-600 p-6 rounded-lg shadow-xl`}>
            <h3 className="text-sm font-medium text-gray-500 mb-2">{label || key} - {stats.pct(stats.cats[key])}</h3>
            <p className="text-2xl font-bold">₹{stats.cats[key]}</p>
            <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
              <div className={`bg-${color}-600 h-1 rounded-full`} style={{ width: stats.pct(stats.cats[key]) }}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="p-4 border-1 rounded-lg border-gray-200 shadow-md mb-6">
        <div className="flex gap-4 flex-wrap">
          <input
            type="text"
            placeholder="Search by source or amount"
            className="min-w-60 border border-gray-400 rounded-lg px-3 py-2"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          <select className="border border-gray-400 rounded-lg px-3 py-2" onChange={(e) => { setYearFilter(e.target.value); setPage(1); }} value={yearFilter}>
            <option value="All">Year</option>
            {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select className="border border-gray-400 rounded-lg px-3 py-2" onChange={(e) => { setMonthFilter(e.target.value); setPage(1); }}>
            <option value="All">Month</option>
            {['Jan', 'Feb', 'March', 'April', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'].map((m, i) => (
              <option key={i} value={i}>{m}</option>
            ))}
          </select>
          <select className="border border-gray-400 rounded-lg px-3 py-2" onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
            <option value="All">Source</option>
            {['Bhai', 'Papa', 'Renu', 'Sister'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="border-1 border-gray-200 rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sr. No.</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Income Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {pagedEntries.length ? pagedEntries.map((value, index) => (
              <tr key={value._id} className="hover:bg-gray-300/50 cursor-pointer" onClick={() => { setEntry(value); setPopup('View'); }}>
                <td className="px-6 py-4 font-medium">{(page - 1) * PAGE_SIZE + index + 1}</td>
                <td className="px-6 py-4">{new Date(value.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                <td className="px-6 py-4">₹{value.amount}</td>
                <td className="px-6 py-4">{value.incomeSource}</td>
              </tr>
            )) : (
              <tr><td colSpan={5} className="px-6 py-4 text-center">No data found</td></tr>
            )}
            <tr>
              <td className="px-6 py-4 font-medium"></td>
              <td className="py-4 float-right font-medium">Total :</td>
              <td className="px-6 py-4 font-medium text-green-600">₹{stats.total}</td>
              <td colSpan={2}></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-6">
        <p className="text-gray-600">
          Showing {filteredEntries.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredEntries.length)} of {filteredEntries.length} entries
        </p>
        <div className="flex space-x-2">
          <button
            className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-40"
            onClick={() => setPage(p => p - 1)}
            disabled={page === 1}
          >Previous</button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              className={`px-3 py-1 border rounded ${page === i + 1 ? 'bg-blue-600 text-white' : 'hover:bg-gray-50'}`}
              onClick={() => setPage(i + 1)}
            >{i + 1}</button>
          ))}
          <button
            className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-40"
            onClick={() => setPage(p => p + 1)}
            disabled={page === totalPages}
          >Next</button>
        </div>
      </div>
    </div>
  );
};

export default Budget;
