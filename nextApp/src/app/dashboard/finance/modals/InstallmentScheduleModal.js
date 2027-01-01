'use client';

import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Check,
  Clock,
  Edit3,
  FileText,
  Info,
  ListChecks,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  LOAN_CATEGORY_STYLES,
  STATUS_STYLES,
  formatINR,
  formatShortDate,
  parseNoteData,
} from '../constants';
import SecurityPinModal from '@/components/SecurityPinModal';

const inputCls =
  'border border-border bg-input-bg text-text rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500';

export default function InstallmentScheduleModal({
  loan,
  initialTab = 'info',
  onClose,
  onUpdated,
  onEdit,
  onDelete,
  getHeaders,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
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
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pendingDeleteInstId, setPendingDeleteInstId] = useState(null);
  const [pinError, setPinError] = useState('');
  const [pinBusy, setPinBusy] = useState(false);

  useEffect(() => {
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/security-pin/status`, getHeaders())
      .then((res) => setPinEnabled(Boolean(res.data?.enabled)))
      .catch(() => {});
  }, [getHeaders]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, loan?._id]);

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

  const noteData = useMemo(() => parseNoteData(loan?.notes), [loan?.notes]);

  const principal = Number(loan?.principal) || 1;
  const principalPaid = Number(loan?.stats?.principalPaid) || 0;
  const interestPaid = Number(loan?.stats?.interestPaid) || 0;
  const totalPaid = Number(loan?.stats?.totalPaid) || 0;
  const pct = Math.min(100, Math.round((principalPaid / principal) * 100));
  const catStyle = LOAN_CATEGORY_STYLES[loan?.category] || LOAN_CATEGORY_STYLES.Other;
  const statusStyle = STATUS_STYLES[loan?.status] || STATUS_STYLES.Active;
  const nextDue = loan?.stats?.nextDue;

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

  const executeDeleteRow = async (id, pin) => {
    setBusyId(id);
    setPinBusy(true);
    setError('');
    setPinError('');
    try {
      const base = getHeaders();
      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/installments/${id}`, {
        ...base,
        headers: {
          ...(base.headers || {}),
          ...(pin ? { 'x-security-pin': pin } : {}),
        },
      });
      setPendingDeleteInstId(null);
      await onUpdated();
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'PIN_REQUIRED' || code === 'PIN_INVALID') {
        setPinEnabled(true);
        setPendingDeleteInstId(id);
        setPinError(code === 'PIN_INVALID' ? 'Incorrect security PIN.' : 'Enter your security PIN to continue.');
      } else {
        setError(err.response?.data?.message || err.message);
      }
    } finally {
      setBusyId(null);
      setPinBusy(false);
    }
  };

  const deleteRow = (id) => {
    if (pinEnabled) {
      setPinError('');
      setPendingDeleteInstId(id);
      return;
    }
    executeDeleteRow(id);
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
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-border shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-lg text-text truncate">{loan.name}</h2>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${catStyle}`}>
                {loan.category}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusStyle}`}>
                {loan.status}
              </span>
            </div>
            <p className="text-xs text-text-muted mt-0.5">
              {loan.lender || 'No lender'} · {loan.stats?.paidInstallments || 0} / {rows.length} paid · Remaining {formatINR(loan.stats?.remainingBalance)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 border border-border rounded-lg flex items-center justify-center text-text-muted hover:opacity-70 cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Popup Tabs */}
        <div className="flex items-center gap-2 px-6 py-2.5 border-b border-border bg-surface shrink-0">
          <button
            onClick={() => setActiveTab('info')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'info'
                ? 'bg-text text-bg shadow-xs'
                : 'text-text-muted hover:text-text hover:bg-surface-muted'
            }`}
          >
            <Info size={13} />
            <span>Loan Info</span>
          </button>

          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'schedule'
                ? 'bg-text text-bg shadow-xs'
                : 'text-text-muted hover:text-text hover:bg-surface-muted'
            }`}
          >
            <ListChecks size={13} />
            <span>EMI Schedule</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === 'schedule' ? 'bg-bg/20 text-bg' : 'bg-surface-muted text-text-muted'
              }`}
            >
              {rows.length}
            </span>
          </button>
        </div>

        {/* TAB 1: LOAN INFO */}
        {activeTab === 'info' && (
          <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
            {/* Key Metric Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Principal', value: formatINR(loan.principal), cls: 'text-text' },
                { label: 'Total Paid (P+I)', value: formatINR(totalPaid), cls: 'text-emerald-600 dark:text-emerald-400' },
                { label: 'Remaining Principal', value: formatINR(loan.stats?.remainingBalance), cls: 'text-amber-600 dark:text-amber-400' },
                { label: 'Monthly EMI', value: loan.emiAmount > 0 ? formatINR(loan.emiAmount) : 'No active EMI', cls: 'text-blue-600 dark:text-blue-400' },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-border bg-surface-muted/60 p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">{m.label}</p>
                  <p className={`text-lg font-bold mt-1 ${m.cls}`}>{m.value}</p>
                </div>
              ))}
            </div>

            {/* Repayment Progress */}
            <div className="rounded-xl border border-border bg-surface p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-text">Repayment Progress</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{pct}% principal cleared</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-surface-muted overflow-hidden">
                <div
                  className="h-2.5 rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-text-muted flex-wrap gap-2">
                <span>Principal Paid: <strong className="text-text">{formatINR(principalPaid)}</strong> · Interest Paid: <strong className="text-text">{formatINR(interestPaid)}</strong></span>
                <span>{loan.stats?.paidInstallments || 0} / {rows.length} installments paid</span>
              </div>
            </div>

            {/* Core Loan Terms */}
            <div className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                Core Loan Terms
              </h3>
              <div className="rounded-xl border border-border overflow-hidden">
                <table className="w-full text-xs text-left">
                  <tbody className="divide-y divide-border">
                    {[
                      { label: 'Lender', value: loan.lender || '—' },
                      { label: 'Category', value: loan.category || '—' },
                      { label: 'Status', value: loan.status || '—' },
                      { label: 'Interest Rate', value: loan.interestRate ? `${loan.interestRate}% p.a.` : '—' },
                      { label: 'Start Date', value: formatShortDate(loan.startDate) },
                      { label: 'Tenure', value: loan.tenureMonths > 1 ? `${loan.tenureMonths} months` : 'Flexible / Moratorium' },
                      { label: 'Next Due Date', value: nextDue ? formatShortDate(nextDue.dueDate) : 'None' },
                      { label: 'Next EMI Due', value: nextDue ? formatINR(nextDue.EMI) : '—' },
                      { label: 'Overdue EMIs', value: String(loan.stats?.overdueCount || 0) },
                    ].map((item) => (
                      <tr key={item.label} className="hover:bg-surface-muted/30 transition-colors">
                        <td className="px-4 py-2.5 w-2/5 sm:w-56 text-text-muted font-medium bg-surface-muted/40 border-r border-border/60">
                          {item.label}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-text">
                          {item.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Parsed Notes / Additional Info */}
            {(noteData.fields.length > 0 || noteData.groups.length > 0) && (
              <div className="space-y-4">
                {noteData.fields.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                      <FileText size={12} />
                      <span>Account & Additional Details</span>
                    </h3>
                    <div className="rounded-xl border border-border overflow-hidden">
                      <table className="w-full text-xs text-left">
                        <tbody className="divide-y divide-border">
                          {noteData.fields.map((item, i) => (
                            <tr key={i} className="hover:bg-surface-muted/30 transition-colors align-top">
                              <td className="px-4 py-2.5 w-2/5 sm:w-56 text-text-muted font-medium bg-surface-muted/40 border-r border-border/60">
                                {item.label}
                              </td>
                              <td className="px-4 py-2.5 font-semibold text-text break-words">
                                <span>{item.value}</span>
                                {item.subItems.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 mt-2">
                                    {item.subItems.map((sub, si) => (
                                      <span
                                        key={si}
                                        className="px-2 py-0.5 rounded-full text-[10px] font-medium border border-border bg-surface-muted text-text-muted"
                                      >
                                        {sub}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {noteData.groups.map((group) => (
                  <div key={group.title} className="space-y-2">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                      {group.title}
                    </h3>
                    <div className="rounded-xl border border-border divide-y divide-border overflow-hidden bg-surface-muted/20">
                      {group.items.map((item, i) => (
                        <div key={i} className="px-4 py-2.5 flex items-center gap-2.5 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-text-muted/60 shrink-0" />
                          <span className="font-medium text-text">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Footer Actions */}
            {(onEdit || onDelete) && (
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
                {onDelete ? (
                  <button
                    onClick={() => {
                      onClose();
                      onDelete(loan);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-red-500 border border-red-500/25 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>Delete Loan</span>
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('schedule')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-border bg-surface text-text hover:bg-surface-muted transition-colors cursor-pointer"
                  >
                    <ListChecks size={13} />
                    <span>View Schedule</span>
                  </button>
                  {onEdit && (
                    <button
                      onClick={() => {
                        onClose();
                        onEdit(loan);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-text text-bg hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <Edit3 size={13} />
                      <span>Edit Loan</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: EMI SCHEDULE */}
        {activeTab === 'schedule' && (
          <>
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
                      {['#', 'Due Date', 'Paid Date', 'EMI', 'Principal', 'Interest', 'Balance', 'Status', 'Remark', 'Action'].map((h) => (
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
          </>
        )}
      </div>

      {pendingDeleteInstId && (
        <SecurityPinModal
          title="Delete Installment"
          description="Enter your Security PIN to delete this EMI installment."
          confirmLabel="Verify & Delete"
          submitting={pinBusy}
          error={pinError}
          onConfirm={(pin) => executeDeleteRow(pendingDeleteInstId, pin)}
          onCancel={() => {
            setPendingDeleteInstId(null);
            setPinError('');
          }}
        />
      )}
    </div>
  );
}
