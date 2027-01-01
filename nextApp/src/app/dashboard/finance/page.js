'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import {
  AlertTriangle,
  Landmark,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import FinanceTabs from './components/FinanceTabs';
import BudgetSummaryCard from './components/BudgetSummaryCard';
import LoansSummaryCard from './components/LoansSummaryCard';
import { formatINR, getAuthHeaders } from './constants';

const Toast = dynamic(() => import('@/components/Toast'));
const AddBudgetEntry = dynamic(() => import('@/app/dashboard/budget/actions/AddEntry'));
const LoanModal = dynamic(() => import('./modals/LoanModal'));
const InstallmentScheduleModal = dynamic(() => import('./modals/InstallmentScheduleModal'));

const PERIODS = [
  { key: 'month', label: 'This Month' },
  { key: 'year', label: 'This Year' },
  { key: 'all', label: 'All Time' },
];

export default function FinancePage() {
  const { data: session } = useSession();
  const [entries, setEntries] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');
  const [budgetPopup, setBudgetPopup] = useState('');
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [scheduleLoanId, setScheduleLoanId] = useState(null);
  const [busyInstId, setBusyInstId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  const getHeaders = useCallback(() => getAuthHeaders(session), [session]);

  const notify = (msg) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const fetchAll = useCallback(async () => {
    try {
      const headers = getHeaders();
      const [entriesRes, loansRes] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/entries`, headers),
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/loans`, headers),
      ]);
      setEntries(Array.isArray(entriesRes.data) ? entriesRes.data : []);
      setLoans(Array.isArray(loansRes.data?.data) ? loansRes.data.data : []);
    } catch (err) {
      console.error('Error loading finance data:', err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filteredEntries = useMemo(() => {
    const now = new Date();
    return entries.filter((item) => {
      if (period === 'all') return true;
      const d = new Date(item.date);
      if (period === 'year') return d.getFullYear() === now.getFullYear();
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    });
  }, [entries, period]);

  const metrics = useMemo(() => {
    const totalIncome = filteredEntries.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const totalSpent = filteredEntries.reduce(
      (s, e) => s + (e.expenses || []).reduce((es, ex) => es + (Number(ex.amount) || 0), 0),
      0
    );
    const netSavings = totalIncome - totalSpent;

    const activeLoans = loans.filter((l) => l.status !== 'Closed');
    const totalDebtRemaining = activeLoans.reduce(
      (s, l) => s + (Number(l.stats?.remainingBalance) || 0),
      0
    );
    const totalBorrowed = loans.reduce((s, l) => s + (Number(l.principal) || 0), 0);
    const totalPrincipalPaid = loans.reduce(
      (s, l) => s + (Number(l.stats?.principalPaid) || 0),
      0
    );
    const monthlyEmi = activeLoans.reduce((s, l) => s + (Number(l.emiAmount) || 0), 0);
    const overdueCount = activeLoans.reduce((s, l) => s + (Number(l.stats?.overdueCount) || 0), 0);

    const spentPct = totalIncome > 0 ? Math.min(100, Math.round((totalSpent / totalIncome) * 100)) : 0;
    const emiPct = totalIncome > 0 ? Math.min(100, Math.round((monthlyEmi / totalIncome) * 100)) : 0;
    const afterEmiSurplus = netSavings - (period === 'month' ? monthlyEmi : 0);

    return {
      totalIncome,
      totalSpent,
      netSavings,
      activeLoanCount: activeLoans.length,
      totalDebtRemaining,
      totalBorrowed,
      totalPrincipalPaid,
      monthlyEmi,
      overdueCount,
      spentPct,
      emiPct,
      afterEmiSurplus,
    };
  }, [filteredEntries, loans, period]);

  const scheduleLoan = useMemo(
    () => loans.find((l) => l._id === scheduleLoanId) || null,
    [loans, scheduleLoanId]
  );

  const handleMarkPaid = async (inst) => {
    setBusyInstId(inst._id);
    try {
      await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL}/installments/${inst._id}`,
        { status: 'Paid' },
        getHeaders()
      );
      await fetchAll();
      notify(`Marked ${inst.loanName} #${inst.installmentNo} as paid`);
    } catch (err) {
      notify(err.response?.data?.message || err.message);
    } finally {
      setBusyInstId(null);
    }
  };

  const kpiCards = [
    {
      label: 'Total Income',
      value: formatINR(metrics.totalIncome),
      sub: `${filteredEntries.length} budget entries`,
      icon: TrendingUp,
      accent: 'text-emerald-600 dark:text-emerald-400',
      iconBg: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Total Spent',
      value: formatINR(metrics.totalSpent),
      sub: `${metrics.spentPct}% of income spent`,
      icon: TrendingDown,
      accent: 'text-rose-500 dark:text-rose-400',
      iconBg: 'bg-rose-500/12 text-rose-500 dark:text-rose-400',
    },
    {
      label: 'Debt Remaining',
      value: formatINR(metrics.totalDebtRemaining),
      sub: `${metrics.activeLoanCount} active loan${metrics.activeLoanCount === 1 ? '' : 's'}${metrics.overdueCount > 0 ? ` · ${metrics.overdueCount} overdue` : ''}`,
      icon: Landmark,
      accent: metrics.overdueCount > 0 ? 'text-red-500' : 'text-amber-600 dark:text-amber-400',
      iconBg: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Monthly EMI Load',
      value: formatINR(metrics.monthlyEmi),
      sub: period === 'month' ? `${metrics.emiPct}% of this month's income` : `Paid ${formatINR(metrics.totalPrincipalPaid)} principal`,
      icon: Wallet,
      accent: 'text-blue-600 dark:text-blue-400',
      iconBg: 'bg-blue-500/12 text-blue-600 dark:text-blue-400',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-full bg-bg text-text">
      <PageHeader title="Finance">
        <button
          onClick={() => setBudgetPopup('AddEntry')}
          className="px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border border-border bg-surface text-text hover:bg-surface-muted transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} />
          <span>Budget Entry</span>
        </button>
        <button
          onClick={() => setShowLoanModal(true)}
          className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-text text-bg hover:opacity-90 transition-opacity shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} />
          <span>Add Loan</span>
        </button>
      </PageHeader>

      <div className="px-3 sm:px-6 py-4 sm:py-5 space-y-5 max-w-7xl mx-auto w-full">
        {/* Top bar: section tabs + period filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <FinanceTabs />

          <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-border bg-surface-muted w-fit">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  period === p.key
                    ? 'bg-surface text-text shadow-2xs border border-border'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Overdue Alert */}
        {metrics.overdueCount > 0 && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-semibold">
              <AlertTriangle size={15} className="shrink-0" />
              <span>
                You have {metrics.overdueCount} overdue EMI installment{metrics.overdueCount === 1 ? '' : 's'} pending payment.
              </span>
            </div>
            <button
              onClick={() => {
                const overdueLoan = loans.find((l) => (l.stats?.overdueCount || 0) > 0);
                if (overdueLoan) setScheduleLoanId(overdueLoan._id);
              }}
              className="px-3 py-1 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer shrink-0"
            >
              Review
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-2xl border border-border bg-surface-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {kpiCards.map(({ label, value, sub, icon: Icon, accent, iconBg }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-border bg-surface p-4 shadow-2xs flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                      {label}
                    </span>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
                      <Icon size={15} />
                    </div>
                  </div>
                  <div>
                    <p className={`text-xl sm:text-2xl font-bold tracking-tight ${accent}`}>
                      {value}
                    </p>
                    <p className="text-[11px] text-text-muted mt-0.5 truncate">{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Combined Cashflow Allocation Strip */}
            <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 shadow-2xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-text">Budget vs Debt Balance</h2>
                  <p className="text-xs text-text-muted">
                    {period === 'month'
                      ? 'Income split across living expenses, monthly EMIs, and surplus'
                      : 'Net savings compared against active debt obligations'}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs flex-wrap">
                  <span className="text-text-muted">
                    Net Savings:{' '}
                    <strong className={metrics.netSavings >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}>
                      {formatINR(metrics.netSavings)}
                    </strong>
                  </span>
                  {period === 'month' && (
                    <span className="text-text-muted">
                      After EMIs:{' '}
                      <strong className={metrics.afterEmiSurplus >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}>
                        {formatINR(metrics.afterEmiSurplus)}
                      </strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="w-full h-2.5 rounded-full bg-surface-muted overflow-hidden flex">
                {(() => {
                  const base = Math.max(metrics.totalIncome, metrics.totalSpent + (period === 'month' ? metrics.monthlyEmi : 0), 1);
                  const expW = (metrics.totalSpent / base) * 100;
                  const emiW = period === 'month' ? (metrics.monthlyEmi / base) * 100 : 0;
                  const savW = Math.max(0, 100 - expW - emiW);
                  return (
                    <>
                      <div className="h-full bg-rose-500 transition-all duration-500" style={{ width: `${expW}%` }} title={`Expenses: ${formatINR(metrics.totalSpent)}`} />
                      {emiW > 0 && (
                        <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${emiW}%` }} title={`Monthly EMIs: ${formatINR(metrics.monthlyEmi)}`} />
                      )}
                      {savW > 0 && metrics.totalIncome > 0 && (
                        <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${savW}%` }} title="Remaining surplus" />
                      )}
                    </>
                  );
                })()}
              </div>

              <div className="flex items-center gap-4 text-[11px] text-text-muted flex-wrap">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  Expenses ({formatINR(metrics.totalSpent)})
                </span>
                {period === 'month' && (
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    Monthly EMIs ({formatINR(metrics.monthlyEmi)})
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Available Surplus
                </span>
              </div>
            </div>

            {/* Dual Management Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              <BudgetSummaryCard
                entries={filteredEntries}
                onAddEntry={() => setBudgetPopup('AddEntry')}
              />
              <LoansSummaryCard
                loans={loans}
                onAddLoan={() => setShowLoanModal(true)}
                onMarkPaid={handleMarkPaid}
                busyInstId={busyInstId}
              />
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      {budgetPopup === 'AddEntry' && (
        <AddBudgetEntry
          setPopup={setBudgetPopup}
          getHeaders={getHeaders}
          onSuccess={(msg) => {
            setBudgetPopup('');
            notify(msg);
            fetchAll();
          }}
        />
      )}

      {showLoanModal && (
        <LoanModal
          getHeaders={getHeaders}
          onClose={() => setShowLoanModal(false)}
          onSuccess={(msg) => {
            setShowLoanModal(false);
            notify(msg);
            fetchAll();
          }}
        />
      )}

      {scheduleLoan && (
        <InstallmentScheduleModal
          loan={scheduleLoan}
          getHeaders={getHeaders}
          onClose={() => setScheduleLoanId(null)}
          onUpdated={fetchAll}
        />
      )}

      {showToast && (
        <Toast setPopup={() => setShowToast(false)} toastMsg={toastMsg} />
      )}
    </div>
  );
}
