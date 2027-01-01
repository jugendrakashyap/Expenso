'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import {
  CalendarClock,
  Edit3,
  Landmark,
  ListChecks,
  Plus,
  Trash2,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import FinanceTabs from '../components/FinanceTabs';
import {
  LOAN_CATEGORY_STYLES,
  STATUS_STYLES,
  formatINR,
  formatShortDate,
  getAuthHeaders,
  getLenderKey,
  groupLoansByLender,
} from '../constants';

const Toast = dynamic(() => import('@/components/Toast'));
const SecurityPinModal = dynamic(() => import('@/components/SecurityPinModal'));
const LoanModal = dynamic(() => import('../modals/LoanModal'));
const InstallmentScheduleModal = dynamic(() => import('../modals/InstallmentScheduleModal'));
const LenderScheduleModal = dynamic(() => import('../modals/LenderScheduleModal'));

function LoansTable({ loans, header = null, onEdit, onDelete, onOpenLoan }) {
  return (
    <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-2xs">
      {header}
      {/* Desktop Table (no horizontal scroll) */}
      <div className="hidden md:block overflow-hidden">
        <table className="w-full table-auto text-sm text-left">
          <thead className="bg-surface-muted border-b border-border">
            <tr>
              {[
                { label: 'Loan', cls: 'pl-4 pr-3' },
                { label: 'Status', cls: 'px-3' },
                { label: 'Principal / Paid', cls: 'px-3' },
                { label: 'EMI / Rate', cls: 'px-3' },
                { label: 'Progress', cls: 'px-3 w-36' },
                { label: 'Remaining', cls: 'px-3' },
                { label: 'Next Due', cls: 'px-3' },
                { label: 'Actions', cls: 'pl-2 pr-4 text-right w-20' },
              ].map(({ label, cls }) => (
                <th
                  key={label}
                  className={`${cls} py-3 text-[10px] font-semibold uppercase tracking-wider text-text-muted whitespace-nowrap`}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loans.map((loan) => {
              const principal = Number(loan.principal) || 1;
              const principalPaid = Number(loan.stats?.principalPaid) || 0;
              const interestPaid = Number(loan.stats?.interestPaid) || 0;
              const totalPaid = Number(loan.stats?.totalPaid) || 0;
              const pct = Math.min(100, Math.round((principalPaid / principal) * 100));
              const catStyle = LOAN_CATEGORY_STYLES[loan.category] || LOAN_CATEGORY_STYLES.Other;
              const statusStyle = STATUS_STYLES[loan.status] || STATUS_STYLES.Active;
              const nextDue = loan.stats?.nextDue;

              return (
                <tr
                  key={loan._id}
                  onClick={() => onOpenLoan(loan._id, 'info')}
                  className="hover:bg-surface-muted/50 transition-colors cursor-pointer align-middle"
                >
                  <td className="pl-4 pr-3 py-3.5 max-w-[230px]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg border border-border bg-surface-muted flex items-center justify-center shrink-0">
                        <Landmark size={15} className="text-text" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-text text-xs sm:text-sm truncate">{loan.name}</span>
                          <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-semibold border shrink-0 ${catStyle}`}>
                            {loan.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-text-muted mt-0.5 truncate">
                          {formatShortDate(loan.startDate)}
                          {loan.tenureMonths > 1 ? ` · ${loan.tenureMonths} mo` : ''}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <div className="flex flex-col items-start gap-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusStyle}`}>
                        {loan.status}
                      </span>
                      {(loan.stats?.overdueCount || 0) > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold border border-red-500/30 bg-red-500/10 text-red-500">
                          {loan.stats.overdueCount} overdue
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <p className="font-bold text-text text-xs sm:text-sm">{formatINR(loan.principal)}</p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                      Paid: {formatINR(totalPaid)}
                    </p>
                    <p className="text-[10px] text-text-muted hidden xl:block">
                      P: {formatINR(principalPaid)} · I: {formatINR(interestPaid)}
                    </p>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <p className="font-semibold text-text text-xs sm:text-sm">
                      {loan.emiAmount > 0 ? `${formatINR(loan.emiAmount)}/mo` : 'No EMI'}
                    </p>
                    <p className="text-[11px] text-text-muted">{loan.interestRate}% p.a.</p>
                  </td>

                  <td className="px-3 py-3.5 w-36">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-text-muted font-medium">
                          {loan.stats?.paidInstallments || 0}/{loan.stats?.totalInstallments || 0}
                        </span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">{pct}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-surface-muted overflow-hidden">
                        <div
                          className="h-1.5 rounded-full bg-emerald-500 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-text-muted truncate">
                        {loan.stats?.totalInstallments > 0
                          ? `${loan.stats?.pendingInstallments || 0} left`
                          : 'Moratorium'}
                      </p>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <p className="font-bold text-xs sm:text-sm text-amber-600 dark:text-amber-400">
                      {formatINR(loan.stats?.remainingBalance)}
                    </p>
                    <p className="text-[10px] text-text-muted">principal</p>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    {nextDue ? (
                      <div>
                        <p className="text-xs font-semibold text-text flex items-center gap-1">
                          <CalendarClock size={12} className="text-text-muted shrink-0" />
                          {formatShortDate(nextDue.dueDate)}
                        </p>
                        <p className="text-[11px] text-text-muted mt-0.5">
                          {formatINR(nextDue.EMI)}
                        </p>
                      </div>
                    ) : (
                      <span className="text-[11px] text-text-muted">
                        {loan.status === 'Closed' ? 'All clear' : 'No EMI due'}
                      </span>
                    )}
                  </td>

                  <td className="pl-2 pr-4 py-3.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onEdit(loan)}
                        title="Edit loan"
                        className="p-1.5 rounded-lg border border-transparent text-text-muted hover:text-text hover:bg-surface-muted hover:border-border transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => onDelete(loan)}
                        title="Delete loan"
                        className="p-1.5 rounded-lg border border-transparent text-red-500 hover:bg-red-500/10 hover:border-red-500/20 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Rows (no horizontal scroll) */}
      <div className="md:hidden divide-y divide-border">
        {loans.map((loan) => {
          const principal = Number(loan.principal) || 1;
          const principalPaid = Number(loan.stats?.principalPaid) || 0;
          const pct = Math.min(100, Math.round((principalPaid / principal) * 100));
          const catStyle = LOAN_CATEGORY_STYLES[loan.category] || LOAN_CATEGORY_STYLES.Other;
          const statusStyle = STATUS_STYLES[loan.status] || STATUS_STYLES.Active;
          const nextDue = loan.stats?.nextDue;

          return (
            <div
              key={loan._id}
              onClick={() => onOpenLoan(loan._id, 'info')}
              className="p-4 space-y-2.5 hover:bg-surface-muted/40 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-sm text-text truncate">{loan.name}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-semibold border ${statusStyle}`}>
                      {loan.status}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-semibold border ${catStyle}`}>
                      {loan.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-text-muted mt-0.5">
                    {formatShortDate(loan.startDate)} · {loan.interestRate}% p.a.
                    {loan.emiAmount > 0 ? ` · EMI ${formatINR(loan.emiAmount)}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onEdit(loan)}
                    title="Edit loan"
                    className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-muted cursor-pointer"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => onDelete(loan)}
                    title="Delete loan"
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">
                  Principal: <strong className="text-text">{formatINR(loan.principal)}</strong>
                </span>
                <span className="text-amber-600 dark:text-amber-400 font-bold">
                  Rem: {formatINR(loan.stats?.remainingBalance)}
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-surface-muted overflow-hidden">
                <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
              </div>

              <div className="flex items-center justify-between text-[11px] text-text-muted">
                <span>{loan.stats?.paidInstallments || 0}/{loan.stats?.totalInstallments || 0} EMIs ({pct}%)</span>
                <span>{nextDue ? `Next: ${formatShortDate(nextDue.dueDate)} (${formatINR(nextDue.EMI)})` : loan.status === 'Closed' ? 'All clear' : 'No EMI due'}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LoansPageContent() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialLender = searchParams.get('lender') || 'All';

  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lenderFilter, setLenderFilter] = useState(initialLender);
  const [statusFilter, setStatusFilter] = useState('All');
  const [editingLoan, setEditingLoan] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [scheduleLoanId, setScheduleLoanId] = useState(null);
  const [modalInitialTab, setModalInitialTab] = useState('info');
  const [masterScheduleLender, setMasterScheduleLender] = useState(null);
  const [deletingLoan, setDeletingLoan] = useState(null);
  const [pinEnabled, setPinEnabled] = useState(false);
  const [showPinForDelete, setShowPinForDelete] = useState(false);
  const [pinError, setPinError] = useState('');
  const [pinBusy, setPinBusy] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    setLenderFilter(searchParams.get('lender') || 'All');
  }, [searchParams]);

  const getHeaders = useCallback(() => getAuthHeaders(session), [session]);

  const notify = (msg) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const selectLender = (nextLender) => {
    setLenderFilter(nextLender);
    setStatusFilter('All');
    const url = nextLender === 'All'
      ? '/dashboard/finance/loans'
      : `/dashboard/finance/loans?lender=${encodeURIComponent(nextLender)}`;
    router.replace(url, { scroll: false });
  };

  const fetchLoans = useCallback(async () => {
    try {
      const headers = getHeaders();
      const [loansRes, pinRes] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/loans`, headers),
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/security-pin/status`, headers).catch(() => null),
      ]);
      setLoans(Array.isArray(loansRes.data?.data) ? loansRes.data.data : []);
      if (pinRes?.data) setPinEnabled(Boolean(pinRes.data.enabled));
    } catch (err) {
      console.error('Error fetching loans:', err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders]);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  const lenderGroups = useMemo(() => groupLoansByLender(loans), [loans]);

  const scopedLoans = useMemo(() => {
    const base = lenderFilter === 'All'
      ? loans
      : loans.filter((l) => getLenderKey(l) === lenderFilter);
    return [...base].sort((a, b) => {
      const dateDiff = new Date(b.startDate || b.createdAt) - new Date(a.startDate || a.createdAt);
      if (dateDiff !== 0) return dateDiff;
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    });
  }, [loans, lenderFilter]);

  const filteredLoans = useMemo(() => {
    if (statusFilter === 'All') return scopedLoans;
    return scopedLoans.filter((l) => l.status === statusFilter);
  }, [scopedLoans, statusFilter]);

  const summary = useMemo(() => {
    const totalBorrowed = scopedLoans.reduce((s, l) => s + (Number(l.principal) || 0), 0);
    const totalPrincipalPaid = scopedLoans.reduce((s, l) => s + (Number(l.stats?.principalPaid) || 0), 0);
    const totalPaid = scopedLoans.reduce((s, l) => s + (Number(l.stats?.totalPaid) || 0), 0);
    const active = scopedLoans.filter((l) => l.status !== 'Closed');
    const remainingBalance = active.reduce((s, l) => s + (Number(l.stats?.remainingBalance) || 0), 0);
    const monthlyEmi = active.reduce((s, l) => s + (Number(l.emiAmount) || 0), 0);
    const repaidPct = totalBorrowed > 0 ? Math.min(100, Math.round((totalPrincipalPaid / totalBorrowed) * 100)) : 0;
    return {
      totalCount: scopedLoans.length,
      activeCount: active.length,
      closedCount: scopedLoans.length - active.length,
      totalBorrowed,
      totalPrincipalPaid,
      totalPaid,
      remainingBalance,
      monthlyEmi,
      repaidPct,
    };
  }, [scopedLoans]);

  const scheduleLoan = useMemo(
    () => loans.find((l) => l._id === scheduleLoanId) || null,
    [loans, scheduleLoanId]
  );

  const masterScheduleLoans = useMemo(() => {
    if (!masterScheduleLender) return [];
    return loans.filter((l) => getLenderKey(l) === masterScheduleLender);
  }, [loans, masterScheduleLender]);

  const executeDeleteLoan = async (pin) => {
    if (!deletingLoan) return;
    setPinBusy(true);
    setPinError('');
    try {
      const base = getHeaders();
      const res = await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL}/loans/${deletingLoan._id}`,
        {
          ...base,
          headers: {
            ...(base.headers || {}),
            ...(pin ? { 'x-security-pin': pin } : {}),
          },
        }
      );
      setShowPinForDelete(false);
      setDeletingLoan(null);
      notify(res.data?.message || 'Loan deleted');
      fetchLoans();
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'PIN_REQUIRED' || code === 'PIN_INVALID') {
        setPinEnabled(true);
        setShowPinForDelete(true);
        setPinError(code === 'PIN_INVALID' ? 'Incorrect security PIN.' : 'Enter your security PIN to continue.');
      } else {
        notify(err.response?.data?.message || err.message);
      }
    } finally {
      setPinBusy(false);
    }
  };

  const requestDeleteLoan = async (loan) => {
    setDeletingLoan(loan);
    setPinError('');
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/security-pin/status`, getHeaders());
      const enabled = Boolean(res.data?.enabled);
      setPinEnabled(enabled);
      setShowPinForDelete(enabled);
    } catch {
      setShowPinForDelete(pinEnabled);
    }
  };

  const confirmDelete = () => {
    if (pinEnabled) {
      setPinError('');
      setShowPinForDelete(true);
      return;
    }
    executeDeleteLoan();
  };

  const openEdit = (loan) => {
    setEditingLoan(loan);
    setShowModal(true);
  };

  const openLoanModal = (loanId, tab = 'info') => {
    setModalInitialTab(tab);
    setScheduleLoanId(loanId);
  };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-bg text-text">
      <PageHeader title={lenderFilter === 'All' ? 'Loans' : `${lenderFilter} Loans`}>
        {lenderFilter !== 'All' && scopedLoans.length > 0 && (
          <button
            onClick={() => setMasterScheduleLender(lenderFilter)}
            className="px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border border-border bg-surface text-text hover:bg-surface-muted transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <ListChecks size={14} />
            <span>Master Schedule</span>
          </button>
        )}
        <button
          onClick={() => {
            setEditingLoan(null);
            setShowModal(true);
          }}
          className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-text text-bg hover:opacity-90 transition-opacity shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} />
          <span>{lenderFilter === 'All' ? 'Add Loan' : `Add ${lenderFilter} Loan`}</span>
        </button>
      </PageHeader>

      <div className="px-3 sm:px-6 py-4 sm:py-5 space-y-5 max-w-7xl mx-auto w-full">
        {/* Finance Section Tabs + Status Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <FinanceTabs />

          <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-border bg-surface-muted w-fit">
            {['All', 'Active', 'Closed'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-surface text-text shadow-2xs border border-border'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Lender Switcher Bar */}
        {lenderGroups.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => selectLender('All')}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                lenderFilter === 'All'
                  ? 'bg-text text-bg border-text shadow-xs'
                  : 'bg-surface text-text-muted border-border hover:text-text hover:bg-surface-muted'
              }`}
            >
              <span>All Lenders</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${lenderFilter === 'All' ? 'bg-bg/20 text-bg' : 'bg-surface-muted text-text-muted'}`}>
                {loans.length}
              </span>
            </button>

            {lenderGroups.map((group) => {
              const active = lenderFilter === group.lender;
              return (
                <button
                  key={group.lender}
                  onClick={() => selectLender(group.lender)}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'bg-text text-bg border-text shadow-xs'
                      : 'bg-surface text-text-muted border-border hover:text-text hover:bg-surface-muted'
                  }`}
                >
                  <Landmark size={13} />
                  <span>{group.lender}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${active ? 'bg-bg/20 text-bg' : 'bg-surface-muted text-text-muted'}`}>
                    {group.loans.length}
                  </span>
                  <span className={`text-[10px] font-medium ${active ? 'text-bg/80' : 'text-amber-600 dark:text-amber-400'}`}>
                    {formatINR(group.remainingBalance)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Scoped Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              label: lenderFilter === 'All' ? 'Total Borrowed' : `${lenderFilter} Borrowed`,
              value: formatINR(summary.totalBorrowed),
              sub: `${summary.activeCount} active · ${summary.closedCount} closed`,
              cls: 'text-text',
            },
            {
              label: 'Total Repaid (P+I)',
              value: formatINR(summary.totalPaid),
              sub: `${summary.repaidPct}% principal cleared`,
              cls: 'text-emerald-600 dark:text-emerald-400',
            },
            {
              label: 'Remaining Principal',
              value: formatINR(summary.remainingBalance),
              sub: lenderFilter === 'All' ? 'Across all active loans' : `Active ${lenderFilter} principal`,
              cls: 'text-amber-600 dark:text-amber-400',
            },
            {
              label: 'Next Monthly EMI',
              value: formatINR(summary.monthlyEmi),
              sub: `${summary.activeCount} active loan${summary.activeCount === 1 ? '' : 's'}`,
              cls: 'text-blue-600 dark:text-blue-400',
            },
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-border bg-surface p-4 shadow-2xs">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{card.label}</p>
              <p className={`text-xl sm:text-2xl font-bold tracking-tight mt-2 ${card.cls}`}>{card.value}</p>
              <p className="text-[11px] text-text-muted mt-0.5">{card.sub}</p>
            </div>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-52 rounded-2xl border border-border bg-surface-muted animate-pulse" />
            ))}
          </div>
        ) : lenderFilter === 'All' && lenderGroups.length > 0 ? (
          /* Grouped separate sections per lender */
          <div className="space-y-6">
            {lenderGroups.map((group) => {
              const visible = statusFilter === 'All'
                ? group.loans
                : group.loans.filter((l) => l.status === statusFilter);
              if (visible.length === 0) return null;

              return (
                <LoansTable
                  key={group.lender}
                  loans={visible}
                  onEdit={openEdit}
                  onDelete={requestDeleteLoan}
                  onOpenLoan={openLoanModal}
                  header={
                    <div className="bg-surface-muted/40 border-b border-border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl border border-border bg-surface flex items-center justify-center shrink-0">
                          <Landmark size={17} className="text-text" />
                        </div>
                        <div>
                          <h2 className="text-sm sm:text-base font-bold text-text">{group.lender}</h2>
                          <p className="text-[11px] text-text-muted">
                            {group.activeCount} active · {group.closedCount} closed · Remaining {formatINR(group.remainingBalance)} · Next EMI {formatINR(group.monthlyEmi)}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => setMasterScheduleLender(group.lender)}
                        className="px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-semibold text-text hover:bg-surface-muted transition-colors flex items-center gap-1.5 cursor-pointer w-fit"
                      >
                        <ListChecks size={13} />
                        <span>Schedule</span>
                      </button>
                    </div>
                  }
                />
              );
            })}
          </div>
        ) : filteredLoans.length > 0 ? (
          <LoansTable
            loans={filteredLoans}
            onEdit={openEdit}
            onDelete={requestDeleteLoan}
            onOpenLoan={openLoanModal}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl border border-border bg-surface-muted flex items-center justify-center mx-auto">
              <Landmark size={22} className="text-text-muted" />
            </div>
            <div>
              <p className="text-sm font-bold text-text">No loans found</p>
              <p className="text-xs text-text-muted mt-1">
                {statusFilter !== 'All'
                  ? `No ${statusFilter.toLowerCase()} loans for ${lenderFilter}.`
                  : 'Add your first loan to track repayments alongside your budget.'}
              </p>
            </div>
            <button
              onClick={() => {
                setEditingLoan(null);
                setShowModal(true);
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-text text-bg hover:opacity-90 cursor-pointer"
            >
              + Add Loan
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Loan Modal */}
      {showModal && (
        <LoanModal
          loan={editingLoan}
          defaultLender={lenderFilter === 'All' ? '' : lenderFilter}
          getHeaders={getHeaders}
          onClose={() => {
            setShowModal(false);
            setEditingLoan(null);
          }}
          onSuccess={(msg) => {
            setShowModal(false);
            setEditingLoan(null);
            notify(msg);
            fetchLoans();
          }}
        />
      )}

      {/* Loan Details & EMI Schedule Modal */}
      {scheduleLoan && (
        <InstallmentScheduleModal
          loan={scheduleLoan}
          initialTab={modalInitialTab}
          getHeaders={getHeaders}
          onClose={() => setScheduleLoanId(null)}
          onUpdated={fetchLoans}
          onEdit={openEdit}
          onDelete={requestDeleteLoan}
        />
      )}

      {/* Combined Lender Master Schedule Modal */}
      {masterScheduleLender && (
        <LenderScheduleModal
          lender={masterScheduleLender}
          loans={masterScheduleLoans}
          getHeaders={getHeaders}
          onClose={() => setMasterScheduleLender(null)}
          onUpdated={fetchLoans}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingLoan && !showPinForDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => e.target === e.currentTarget && setDeletingLoan(null)}
        >
          <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-2xl space-y-5">
            <div>
              <h3 className="font-bold text-base text-red-500">Delete Loan?</h3>
              <p className="text-xs text-text-muted mt-1.5">
                This will permanently remove <strong>{deletingLoan.name}</strong> and all of its EMI installments.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeletingLoan(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-surface-muted text-text-muted hover:opacity-80 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
              >
                {pinEnabled ? 'Continue' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Security PIN Verification Modal for Loan Deletion */}
      {deletingLoan && showPinForDelete && (
        <SecurityPinModal
          title="Delete Loan"
          description={`Enter your Security PIN to permanently delete "${deletingLoan.name}".`}
          confirmLabel="Verify & Delete"
          submitting={pinBusy}
          error={pinError}
          onConfirm={executeDeleteLoan}
          onCancel={() => {
            setShowPinForDelete(false);
            setDeletingLoan(null);
            setPinError('');
          }}
        />
      )}

      {showToast && (
        <Toast setPopup={() => setShowToast(false)} toastMsg={toastMsg} />
      )}
    </div>
  );
}

export default function LoansPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 p-6">
          <div className="h-40 rounded-2xl border border-border bg-surface-muted animate-pulse" />
        </div>
      }
    >
      <LoansPageContent />
    </Suspense>
  );
}
