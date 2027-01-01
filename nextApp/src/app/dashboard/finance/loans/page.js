'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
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
const LoanModal = dynamic(() => import('../modals/LoanModal'));
const InstallmentScheduleModal = dynamic(() => import('../modals/InstallmentScheduleModal'));
const LenderScheduleModal = dynamic(() => import('../modals/LenderScheduleModal'));

function LoanCard({ loan, onEdit, onDelete, onOpenSchedule }) {
  const principal = Number(loan.principal) || 1;
  const principalPaid = Number(loan.stats?.principalPaid) || 0;
  const pct = Math.min(100, Math.round((principalPaid / principal) * 100));
  const catStyle = LOAN_CATEGORY_STYLES[loan.category] || LOAN_CATEGORY_STYLES.Other;
  const statusStyle = STATUS_STYLES[loan.status] || STATUS_STYLES.Active;
  const nextDue = loan.stats?.nextDue;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-2xs flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl border border-border bg-surface-muted flex items-center justify-center shrink-0">
            <Landmark size={18} className="text-text" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-text truncate">{loan.name}</h2>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${catStyle}`}>
                {loan.category}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusStyle}`}>
                {loan.status}
              </span>
            </div>
            <p className="text-xs text-text-muted mt-0.5">
              {loan.lender || 'No lender'} · Started {formatShortDate(loan.startDate)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEdit(loan)}
            title="Edit loan"
            className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <Edit3 size={14} />
          </button>
          <button
            onClick={() => onDelete(loan)}
            title="Delete loan"
            className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Numbers row */}
      <div className="grid grid-cols-3 gap-2 p-3 rounded-xl border border-border bg-surface-muted/60 text-xs">
        <div>
          <p className="text-[10px] uppercase text-text-muted font-semibold">Principal</p>
          <p className="font-bold text-text mt-0.5">{formatINR(loan.principal)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase text-text-muted font-semibold">EMI / mo</p>
          <p className="font-bold text-text mt-0.5">{formatINR(loan.emiAmount)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase text-text-muted font-semibold">Rate</p>
          <p className="font-bold text-text mt-0.5">{loan.interestRate}% p.a.</p>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-text-muted">
            Remaining: <strong className="text-text">{formatINR(loan.stats?.remainingBalance)}</strong>
          </span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">{pct}% cleared</span>
        </div>
        <div className="w-full h-2 rounded-full bg-surface-muted overflow-hidden">
          <div
            className="h-2 rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-text-muted">
          <span className="flex items-center gap-1">
            <CheckCircle2 size={12} className="text-emerald-500" />
            {loan.stats?.paidInstallments || 0} / {loan.stats?.totalInstallments || 0} EMIs paid
          </span>
          {nextDue ? (
            <span className="flex items-center gap-1">
              <CalendarClock size={12} />
              Next: {formatShortDate(nextDue.dueDate)}
            </span>
          ) : (
            <span>All clear</span>
          )}
        </div>
      </div>

      {loan.notes && (
        <p className="text-xs text-text-muted bg-surface-muted/40 rounded-lg px-3 py-2 border border-border/60">
          {loan.notes}
        </p>
      )}

      <button
        onClick={() => onOpenSchedule(loan._id)}
        className="mt-auto w-full py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text hover:bg-surface-muted transition-colors cursor-pointer"
      >
        View & Manage EMI Schedule
        {(loan.stats?.overdueCount || 0) > 0 && (
          <span className="ml-2 px-1.5 py-0.5 rounded-full bg-red-500/15 text-red-500 text-[10px]">
            {loan.stats.overdueCount} overdue
          </span>
        )}
      </button>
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
  const [masterScheduleLender, setMasterScheduleLender] = useState(null);
  const [deletingLoan, setDeletingLoan] = useState(null);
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
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/loans`, getHeaders());
      setLoans(Array.isArray(res.data?.data) ? res.data.data : []);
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
    if (lenderFilter === 'All') return loans;
    return loans.filter((l) => getLenderKey(l) === lenderFilter);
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

  const confirmDelete = async () => {
    if (!deletingLoan) return;
    try {
      const res = await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL}/loans/${deletingLoan._id}`,
        getHeaders()
      );
      setDeletingLoan(null);
      notify(res.data?.message || 'Loan deleted');
      fetchLoans();
    } catch (err) {
      notify(err.response?.data?.message || err.message);
    }
  };

  const openEdit = (loan) => {
    setEditingLoan(loan);
    setShowModal(true);
  };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-bg text-text">
      <PageHeader title={lenderFilter === 'All' ? 'Loans & EMIs' : `${lenderFilter} Loans`}>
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
                <section key={group.lender} className="space-y-3">
                  <div className="rounded-2xl border border-border bg-surface-muted/60 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => setMasterScheduleLender(group.lender)}
                        className="px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-semibold text-text hover:bg-surface-muted transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <ListChecks size={13} />
                        <span>Schedule</span>
                      </button>
                      <button
                        onClick={() => selectLender(group.lender)}
                        className="px-3 py-1.5 rounded-lg bg-text text-bg text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
                      >
                        <span>Manage Separately</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {visible.map((loan) => (
                      <LoanCard
                        key={loan._id}
                        loan={loan}
                        onEdit={openEdit}
                        onDelete={setDeletingLoan}
                        onOpenSchedule={setScheduleLoanId}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : filteredLoans.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLoans.map((loan) => (
              <LoanCard
                key={loan._id}
                loan={loan}
                onEdit={openEdit}
                onDelete={setDeletingLoan}
                onOpenSchedule={setScheduleLoanId}
              />
            ))}
          </div>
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

      {/* Single Loan Installment Schedule Modal */}
      {scheduleLoan && (
        <InstallmentScheduleModal
          loan={scheduleLoan}
          getHeaders={getHeaders}
          onClose={() => setScheduleLoanId(null)}
          onUpdated={fetchLoans}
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
      {deletingLoan && (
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
                Delete
              </button>
            </div>
          </div>
        </div>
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
