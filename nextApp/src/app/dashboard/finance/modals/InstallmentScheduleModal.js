'use client';

import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Check, Plus, Trash2, X, Clock } from 'lucide-react';
import { STATUS_STYLES, formatINR, formatShortDate } from '../constants';

const inputCls =
  'border border-border bg-input-bg text-text rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500';

export default function InstallmentScheduleModal({ loan, onClose, onUpdated, getHeaders }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [busyId, setBusyId] = useState(null);
  const [showAddRow, setShowAddRow] = useState(false);
  const [form, setForm] = useState({
    installmentNo: '',
    dueDate: new Date().toISOString().slice(0, 10),
    EMI: loan?.emiAmount || '',
    principle: '',
    interest: '',
    balance: '',
    remark: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const rows = loan?.installments || [];
  const filteredRows = useMemo(() => {
    if (statusFilter === 'All') return rows;
    return rows.filter((r) => (r.effectiveStatus || r.status) === statusFilter);
  }, [rows, statusFilter]);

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

  const deleteRow = async (id) => {
    setBusyId(id);
    setError('');
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/installments/${id}`, getHeaders());
      await onUpdated();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setBusyId(null);
    }
  };

  const addRow = async (e) => {
    e.preventDefault();
    if (!Number(form.EMI)) return setError('EMI amount is required');
    setError('');
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/loans/${loan._id}/installments`,
        form,
        getHeaders()
      );
      setForm({
        installmentNo: '',
        dueDate: new Date().toISOString().slice(0, 10),
        EMI: loan?.emiAmount || '',
        principle: '',
        interest: '',
        balance: '',
        remark: '',
      });
      setShowAddRow(false);
      await onUpdated();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-4xl max-h-[88vh] rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="font-bold text-lg text-text">{loan.name} — EMI Schedule</h2>
            <p className="text-xs text-text-muted mt-0.5">
              {loan.stats?.paidInstallments || 0} / {rows.length} paid · Paid {formatINR(loan.stats?.totalPaid)} · Remaining {formatINR(loan.stats?.remainingBalance)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 border border-border rounded-lg flex items-center justify-center text-text-muted hover:opacity-70 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Toolbar */}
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

          <button
            onClick={() => setShowAddRow((p) => !p)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-text text-bg hover:opacity-90 cursor-pointer"
          >
            <Plus size={13} />
            <span>Add Installment</span>
          </button>
        </div>

        {/* Add row form */}
        {showAddRow && (
          <form onSubmit={addRow} className="px-6 py-3 border-b border-border bg-surface flex flex-wrap gap-2 items-end shrink-0">
            <div className="flex flex-col gap-1 w-16">
              <label className="text-[10px] text-text-muted">#</label>
              <input className={inputCls} type="number" placeholder="Auto" value={form.installmentNo} onChange={(e) => setForm((p) => ({ ...p, installmentNo: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1 w-32">
              <label className="text-[10px] text-text-muted">Due Date</label>
              <input className={inputCls} type="date" value={form.dueDate} onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1 w-24">
              <label className="text-[10px] text-text-muted">EMI (₹) *</label>
              <input className={inputCls} type="number" step="any" required value={form.EMI} onChange={(e) => setForm((p) => ({ ...p, EMI: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1 w-24">
              <label className="text-[10px] text-text-muted">Principal</label>
              <input className={inputCls} type="number" step="any" value={form.principle} onChange={(e) => setForm((p) => ({ ...p, principle: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1 w-24">
              <label className="text-[10px] text-text-muted">Interest</label>
              <input className={inputCls} type="number" step="any" value={form.interest} onChange={(e) => setForm((p) => ({ ...p, interest: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1 w-24">
              <label className="text-[10px] text-text-muted">Balance</label>
              <input className={inputCls} type="number" step="any" value={form.balance} onChange={(e) => setForm((p) => ({ ...p, balance: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1 flex-1 min-w-28">
              <label className="text-[10px] text-text-muted">Remark</label>
              <input className={inputCls} type="text" placeholder="Optional" value={form.remark} onChange={(e) => setForm((p) => ({ ...p, remark: e.target.value }))} />
            </div>
            <button type="submit" className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer">
              Save
            </button>
          </form>
        )}

        {error && (
          <div className="px-6 py-2 text-xs text-red-500 bg-red-500/10 border-b border-red-500/20">
            {error}
          </div>
        )}

        {/* Schedule Table */}
        <div className="overflow-auto flex-1">
          {filteredRows.length > 0 ? (
            <table className="w-full text-xs text-left whitespace-nowrap">
              <thead className="bg-surface-muted border-b border-border sticky top-0">
                <tr>
                  {['#', 'Due Date', 'EMI', 'Principal', 'Interest', 'Balance', 'Status', 'Remark', 'Action'].map((h) => (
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
                      <td className="px-4 py-2.5 text-text-muted font-medium">{row.installmentNo}</td>
                      <td className="px-4 py-2.5 text-text">{formatShortDate(row.dueDate)}</td>
                      <td className="px-4 py-2.5 font-semibold text-text">{formatINR(row.EMI)}</td>
                      <td className="px-4 py-2.5 text-text-muted">{formatINR(row.principle)}</td>
                      <td className="px-4 py-2.5 text-amber-600 dark:text-amber-400">{formatINR(row.interest)}</td>
                      <td className="px-4 py-2.5 text-text-muted">{formatINR(row.balance)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${STATUS_STYLES[displayStatus] || STATUS_STYLES.Pending}`}>
                          {displayStatus}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-text-muted max-w-40 truncate">{row.remark || '—'}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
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
                          <button
                            disabled={busyId === row._id}
                            onClick={() => deleteRow(row._id)}
                            title="Delete installment"
                            className="p-1 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="py-12 text-center text-sm text-text-muted">
              No installments found for this filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
