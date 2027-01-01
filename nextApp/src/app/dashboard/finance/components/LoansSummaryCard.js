'use client';

import Link from 'next/link';
import { ArrowRight, Check, Landmark, Plus } from 'lucide-react';
import {
  STATUS_STYLES,
  formatINR,
  formatShortDate,
  getLenderKey,
  groupLoansByLender,
} from '../constants';

export default function LoansSummaryCard({ loans, onAddLoan, onMarkPaid, busyInstId }) {
  const lenderGroups = groupLoansByLender(loans);
  const activeLoans = loans.filter((l) => l.status !== 'Closed');

  const upcomingEmis = [];
  activeLoans.forEach((loan) => {
    const lender = getLenderKey(loan);
    (loan.installments || []).forEach((inst) => {
      if (inst.status !== 'Paid') {
        upcomingEmis.push({ ...inst, loanName: loan.name, lender, loanId: loan._id });
      }
    });
  });

  upcomingEmis.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const nextEmis = upcomingEmis.slice(0, 5);

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 flex flex-col gap-5 shadow-2xs">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl border border-border bg-surface-muted flex items-center justify-center shrink-0">
            <Landmark size={18} className="text-text" />
          </div>
          <div>
            <h2 className="text-base font-bold text-text">Loans by Lender</h2>
            <p className="text-xs text-text-muted">Manage each lender separately</p>
          </div>
        </div>
        <button
          onClick={onAddLoan}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-text text-bg hover:opacity-90 cursor-pointer shrink-0"
        >
          <Plus size={13} />
          <span>Loan</span>
        </button>
      </div>

      {/* Separate Lender Cards */}
      <div className="space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Lenders ({lenderGroups.length})
        </h3>
        {lenderGroups.length > 0 ? (
          <div className="space-y-2.5">
            {lenderGroups.map((group) => (
              <Link
                key={group.lender}
                href={`/dashboard/finance/loans?lender=${encodeURIComponent(group.lender)}`}
                className="block p-3.5 rounded-xl border border-border bg-surface-muted/50 hover:bg-surface-muted transition-colors space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-text truncate">{group.lender}</p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border border-border bg-surface text-text-muted">
                        {group.activeCount} active{group.closedCount > 0 ? ` · ${group.closedCount} closed` : ''}
                      </span>
                    </div>
                    <p className="text-[11px] text-text-muted mt-0.5">
                      Borrowed {formatINR(group.totalBorrowed)} · Next EMI {formatINR(group.monthlyEmi)}
                      {group.nextDue ? ` (${formatShortDate(group.nextDue.dueDate)})` : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-text">{formatINR(group.remainingBalance)}</p>
                    <p className="text-[10px] text-text-muted">remaining</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="w-full h-1.5 rounded-full bg-surface overflow-hidden border border-border/50">
                    <div
                      className="h-1.5 rounded-full bg-emerald-500 transition-all duration-500"
                      style={{ width: `${group.repaidPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-text-muted">
                    <span>{group.repaidPct}% principal cleared</span>
                    <span className="font-semibold text-text flex items-center gap-0.5">
                      Manage <ArrowRight size={10} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-text-muted rounded-xl border border-dashed border-border space-y-2">
            <p>No loans yet. Add Axis Bank or mPokket loans to track them separately.</p>
            <button
              onClick={onAddLoan}
              className="text-xs font-semibold text-text underline underline-offset-2 cursor-pointer"
            >
              Add your first loan
            </button>
          </div>
        )}
      </div>

      {/* Upcoming EMIs */}
      <div className="space-y-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Upcoming EMIs
        </h3>
        {nextEmis.length > 0 ? (
          <div className="rounded-xl border border-border overflow-hidden divide-y divide-border">
            {nextEmis.map((inst) => {
              const displayStatus = inst.effectiveStatus || 'Pending';
              return (
                <div
                  key={inst._id}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs hover:bg-surface-muted/60 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-text truncate">
                      {inst.loanName} <span className="text-text-muted font-normal">#{inst.installmentNo}</span>
                    </p>
                    <p className="text-[10px] text-text-muted flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <span className="px-1.5 py-0.2 rounded-full text-[9px] font-semibold border border-border bg-surface-muted text-text">
                        {inst.lender}
                      </span>
                      <span>Due {formatShortDate(inst.dueDate)}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-semibold border ${STATUS_STYLES[displayStatus] || STATUS_STYLES.Pending}`}>
                        {displayStatus}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-text">{formatINR(inst.EMI)}</span>
                    <button
                      disabled={busyInstId === inst._id}
                      onClick={() => onMarkPaid(inst)}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold border border-emerald-500/30 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 cursor-pointer disabled:opacity-50"
                    >
                      <Check size={11} />
                      <span>Pay</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-text-muted py-3 text-center">No pending EMIs.</p>
        )}
      </div>

      <Link
        href="/dashboard/finance/loans"
        className="mt-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-border text-xs font-semibold text-text hover:bg-surface-muted transition-colors"
      >
        <span>Manage All Loans</span>
        <ArrowRight size={13} />
      </Link>
    </div>
  );
}
