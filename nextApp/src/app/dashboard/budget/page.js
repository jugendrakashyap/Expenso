'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import PageHeader from '@/components/PageHeader';
import { BudgetSkeleton } from '@/components/Skeleton';

// Constants & Utilities
import { CATEGORIES, PAGE_SIZE, getSessionRange } from './constants';

// Modular Sub-Components
import BudgetHeaderActions from './components/BudgetHeaderActions';
import FinancialSummaryCard from './components/FinancialSummaryCard';
import CategoryCardsGrid from './components/CategoryCardsGrid';
import BudgetFilters from './components/BudgetFilters';
import BudgetTable from './components/BudgetTable';
import BudgetPagination from './components/BudgetPagination';

// Modals & Action Popups
const Toast = dynamic(() => import('@/components/Toast'));
const AddEntry = dynamic(() => import('@/app/dashboard/budget/actions/AddEntry'));
const ViewEntry = dynamic(() => import('@/app/dashboard/budget/actions/ViewEntry'));
const EditEntry = dynamic(() => import('@/app/dashboard/budget/actions/EditEntry'));
const DeleteEntry = dynamic(() => import('@/app/dashboard/budget/actions/DeleteEntry'));
const MonthlyTrendChart = dynamic(() => import('@/app/dashboard/budget/modals/MonthlyTrendChart'));
const BudgetLimits = dynamic(() => import('@/app/dashboard/budget/modals/BudgetLimits'));
const CategoryDetailsModal = dynamic(() => import('@/app/dashboard/budget/modals/CategoryDetailsModal'));

export default function BudgetPage() {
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

  useEffect(() => {
    fetchEntries();
  }, [session]);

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

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const pagedEntries = filteredEntries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loading) return <BudgetSkeleton />;

  const popupComponents = {
    AddEntry: <AddEntry setPopup={setPopup} onSuccess={onSuccess} getHeaders={getHeaders} />,
    View: <ViewEntry setPopup={setPopup} entry={entry} setId={setId} />,
    EditEntry: <EditEntry setPopup={setPopup} id={id} setId={setId} onSuccess={onSuccess} entry={entry} getHeaders={getHeaders} />,
    DeleteEntry: <DeleteEntry setPopup={setPopup} id={id} setId={setId} onSuccess={onSuccess} getHeaders={getHeaders} />,
    Toast: <Toast setPopup={setPopup} toastMsg={toastMsg} />,
  };

  return (
    <div>
      {/* Top Header */}
      <PageHeader title="Budget Management">
        <BudgetHeaderActions
          setShowLimitsModal={setShowLimitsModal}
          setPopup={setPopup}
          filteredEntries={filteredEntries}
          sessionFilter={sessionFilter}
          yearFilter={yearFilter}
          monthFilter={monthFilter}
          stats={stats}
          limits={limits}
        />
      </PageHeader>

      <div className="px-2 lg:px-6 py-2 lg:py-4">
        {/* Modals & Popups */}
        {popupComponents[popup]}
        {showLimitsModal && (
          <BudgetLimits limits={limits} onSave={saveLimits} onClose={() => setShowLimitsModal(false)} />
        )}
        {selectedCategory && (
          <CategoryDetailsModal category={selectedCategory} entries={filteredEntries} onClose={() => setSelectedCategory(null)} />
        )}

        {/* Print / Main Content Area */}
        <div ref={printRef} className="space-y-4">
          {/* 1. Main 3-in-1 Financial Summary Card */}
          <FinancialSummaryCard stats={stats} limits={limits} transactionCount={filteredEntries.length} />

          {/* 2. Responsive 5-Column Category Cards Grid */}
          <CategoryCardsGrid stats={stats} limits={limits} onSelectCategory={setSelectedCategory} />

          {/* 3. Monthly Trend Chart Accordion */}
          <div className="rounded-xl border mb-5 overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="flex justify-between items-center px-5 py-3.5 border-b" style={{ borderColor: 'var(--border)' }}>
              <h2 className="font-semibold text-sm">{monthFilter !== 'All' ? 'Daily' : 'Monthly'} Income vs Expenses</h2>
              <button
                className="text-xs px-3 py-1 rounded-lg border transition-colors hover:opacity-70 cursor-pointer"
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

          {/* 4. Filters Bar */}
          <BudgetFilters
            search={search}
            setSearch={setSearch}
            filter={filter}
            setFilter={setFilter}
            monthFilter={monthFilter}
            setMonthFilter={setMonthFilter}
            yearFilter={yearFilter}
            setYearFilter={setYearFilter}
            sessionFilter={sessionFilter}
            setSessionFilter={setSessionFilter}
            setPage={setPage}
            availableYears={availableYears}
          />

          {/* 5. Transactions Table */}
          <BudgetTable
            pagedEntries={pagedEntries}
            page={page}
            pageSize={PAGE_SIZE}
            onRowClick={(item) => { setEntry(item); setPopup('View'); }}
          />
        </div>

        {/* 6. Pagination Controls */}
        <BudgetPagination
          page={page}
          setPage={setPage}
          totalPages={totalPages}
          totalEntries={filteredEntries.length}
          pageSize={PAGE_SIZE}
        />
      </div>
    </div>
  );
}
