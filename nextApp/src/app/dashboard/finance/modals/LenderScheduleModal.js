'use client';

import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Check, Clock, X } from 'lucide-react';
import { STATUS_STYLES, formatINR, formatShortDate } from '../constants';

export default function LenderScheduleModal({ lender, loans, onClose, onUpdated, getHeaders }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const allRows = useMemo(() => {
    const rows = [];
    loans.forEach((loan) => {
      (loan.installments || []).forEach((inst) => {
        rows.push({
          ...inst,
          loanName: loan.name,
          loanStatus: loan.status,
        });
      });
    });
    return rows.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [loans]);

  const filteredRows = useMemo(() => {
    if (statusFilter === 'All') return allRows;
    return allRows.filter((r) => (r.effectiveStatus || r.status || 'Pending') === statusFilter);
  }, [allRows, statusFilter]);

  const totals = useMemo(() => {
    const paidRows = allRows.filter((r) => r.status === 'Paid');
    const pendingRows = allRows.filter((r) => r.status !== 'Paid');
    return {
      totalEmi: allRows.reduce((s, r) => s + (Number(r.EMI) || 0), 0),
      paidAmount: paidRows.reduce((s, r) => s + (Number(r.EMI) || 0), 0),
      pendingAmount: pendingRows.reduce((s, r) => s + (Number(r.EMI) || 0), 0),
      paidCount: paidRows.length,
    };
  }, [allRows]);

  const togglePaid = async (row) => {
    const nextStatus = row.status === 'Paid' ? 'Pending' : 'Paid';
    setBusyId(row._id);
    setError('');
    try {
      await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL}/installments/${row._id}`,
        { status: nextStatus },
        getHeaders()
      );
      await onUpdated();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-5xl max-h-[88vh] rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="font-bold text-lg text-text">{lender} — Master EMI Schedule</h2>
            <p className="text-xs text-text-muted mt-0.5">
              {totals.paidCount} / {allRows.length} paid · Paid {formatINR(totals.paidAmount)} · Pending {formatINR(totals.pendingAmount)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 border border-border rounded-lg flex items-center justify-center text-text-muted hover:opacity-70 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 px-6 py-3 border-b border-border bg-surface-muted flex-wrap shrink-0">
          <div className="flex items-center gap-1.5">
            {['All', 'Pending', 'Paid', 'Overdue'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-text text-bg'
                    : 'text-text-muted hover:text-text border border-border bg-surface'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-xs font-medium text-text-muted">
            Showing {filteredRows.length} installments across {loans.length} loan{loans.length === 1 ? '' : 's'}
          </span>
        </div>

        {error && (
          <div className="px-6 py-2 text-xs text-red-500 bg-red-500/10 border-b border-red-500/20">
            {error}
          </div>
        )}

        <div className="overflow-auto flex-1">
          {filteredRows.length > 0 ? (
            <table className="w-full text-xs text-left whitespace-nowrap">
              <thead className="bg-surface-muted border-b border-border sticky top-0">
                <tr>
                  {['Loan', '#', 'Due Date', 'Paid Date', 'EMI', 'Principal', 'Interest', 'Balance', 'Status', 'Action'].map((h) => (
                    <th key={h} className="px-4 py-2.5 font-semibold uppercase text-[10px] text-text-muted">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRows.map((row) => {
                  const displayStatus = row.effectiveStatus || row.status || 'Pending';
                  const isPaid = row.status === 'Paid';
                  return (
                    <tr key={row._id} className="hover:bg-surface-muted/60 transition-colors">
                      <td className="px-4 py-2.5 font-semibold text-text">{row.loanName}</td>
                      <td className="px-4 py-2.5 text-text-muted">{row.installmentNo}</td>
                      <td className="px-4 py-2.5 text-text">{formatShortDate(row.dueDate)}</td>
                      <td className="px-4 py-2.5 text-text-muted">{row.paidDate ? formatShortDate(row.paidDate) : '—'}</td>
                      <td className="px-4 py-2.5 font-semibold text-text">{formatINR(row.EMI)}</td>
                      <td className="px-4 py-2.5 text-text-muted">{formatINR(row.principle)}</td>
                      <td className="px-4 py-2.5 text-amber-600 dark:text-amber-400">{formatINR(row.interest)}</td>
                      <td className="px-4 py-2.5 text-text-muted">{formatINR(row.balance)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${STATUS_STYLES[displayStatus] || STATUS_STYLES.Pending}`}>
                          {displayStatus}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <button
                          disabled={busyId === row._id}
                          onClick={() => togglePaid(row)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                            isPaid
                              ? 'border-border text-text-muted hover:text-text bg-surface'
                              : 'border-emerald-500/30 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                          }`}
                        >
                          {isPaid ? <Clock size={11} /> : <Check size={11} />}
                          <span>{isPaid ? 'Undo' : 'Mark Paid'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="py-12 text-center text-sm text-text-muted">
              No installments match this filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
