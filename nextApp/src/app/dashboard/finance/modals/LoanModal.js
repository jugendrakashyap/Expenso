'use client';

import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import { LOAN_CATEGORIES, LOAN_PRESETS, calculateEmi, formatINR, parseNoteData, toInputDate } from '../constants';

const inputCls =
  'w-full border border-border bg-input-bg text-text rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500';

export default function LoanModal({ loan, defaultLender = '', onClose, onSuccess, getHeaders }) {
  const isEditing = Boolean(loan?._id);

  const [name, setName] = useState(loan?.name || '');
  const [lender, setLender] = useState(loan?.lender || defaultLender);
  const [category, setCategory] = useState(
    loan?.category || (/axis/i.test(defaultLender) ? 'Vehicle' : /mpokket/i.test(defaultLender) ? 'Personal' : 'Education')
  );
  const [principal, setPrincipal] = useState(loan?.principal ?? '');
  const [interestRate, setInterestRate] = useState(loan?.interestRate ?? '');
  const [tenureMonths, setTenureMonths] = useState(loan?.tenureMonths ?? 12);
  const [customEmi, setCustomEmi] = useState(isEditing ? loan?.emiAmount ?? '' : '');
  const [startDate, setStartDate] = useState(toInputDate(loan?.startDate));
  const [status, setStatus] = useState(loan?.status || 'Active');
  const [notes, setNotes] = useState(loan?.notes || '');
  const [generateSchedule, setGenerateSchedule] = useState(!isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const noteData = useMemo(() => parseNoteData(loan?.notes), [loan?.notes]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const preview = useMemo(() => {
    const P = Number(principal) || 0;
    const rate = Number(interestRate) || 0;
    const n = Math.max(1, Math.round(Number(tenureMonths) || 1));
    const autoEmi = calculateEmi(P, rate, n);
    const emi = Number(customEmi) > 0 ? Number(customEmi) : autoEmi;
    const totalPayable = emi * n;
    const totalInterest = Math.max(0, totalPayable - P);
    return { autoEmi, emi, totalPayable, totalInterest };
  }, [principal, interestRate, tenureMonths, customEmi]);

  const applyPreset = (preset) => {
    setName(preset.name);
    setCategory(preset.category);
    if (preset.lender) setLender(preset.lender);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError('Loan name is required');
    if (!Number(principal) || Number(principal) <= 0) {
      return setError('Principal must be greater than 0');
    }

    setError('');
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        lender: lender.trim(),
        category,
        principal: Number(principal),
        interestRate: Number(interestRate) || 0,
        tenureMonths: Math.max(1, Math.round(Number(tenureMonths) || 1)),
        emiAmount: Number(customEmi) > 0 ? Number(customEmi) : preview.autoEmi,
        startDate,
        status,
        ...(!isEditing ? { notes } : {}),
        generateSchedule: !isEditing && generateSchedule,
      };

      const url = isEditing
        ? `${process.env.NEXT_PUBLIC_API_URL}/loans/${loan._id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/loans`;

      const res = isEditing
        ? await axios.put(url, payload, getHeaders())
        : await axios.post(url, payload, getHeaders());

      onSuccess(res.data?.message || (isEditing ? 'Loan updated!' : 'Loan added!'));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-xl max-h-[90vh] rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="font-bold text-base text-text">
              {isEditing ? 'Edit Loan' : 'Add New Loan'}
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Track principal, interest, and monthly EMI schedule
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 border border-border rounded-lg flex items-center justify-center text-text-muted hover:opacity-70 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-4">
          {!isEditing && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-text-muted">Quick fill:</span>
              {LOAN_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="text-xs font-medium px-2.5 py-1 rounded-full border border-border bg-surface-muted text-text hover:opacity-80 cursor-pointer transition-opacity"
                >
                  + {preset.name}
                </button>
              ))}
            </div>
          )}

          {/* Read-only Additional Details (from Notes) when editing */}
          {isEditing && (noteData.fields.length > 0 || noteData.groups.length > 0) && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  Additional Details
                </p>
              </div>

              {noteData.fields.length > 0 && (
                <div className="rounded-xl border border-border overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <tbody className="divide-y divide-border">
                      {noteData.fields.map((item, i) => (
                        <tr key={i} className="align-top">
                          <td className="px-4 py-2.5 w-2/5 sm:w-48 text-text-muted font-medium bg-surface-muted/50 border-r border-border/60">
                            {item.label}
                          </td>
                          <td className="px-3.5 py-2.5 text-text font-semibold bg-surface break-words">
                            <span>{item.value}</span>
                            {item.subItems.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-1.5">
                                {item.subItems.map((sub, si) => (
                                  <span
                                    key={si}
                                    className="px-2 py-0.5 rounded-full text-[11px] font-medium border border-border bg-surface-muted text-text"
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
              )}

              {noteData.groups.map((group) => (
                <div key={group.title} className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                    {group.title}
                  </p>
                  <div className="rounded-xl border border-border divide-y divide-border overflow-hidden bg-surface">
                    {group.items.map((item, i) => (
                      <div key={i} className="px-4 py-2.5 flex items-center gap-2.5 text-xs text-text font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-text-muted shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {isEditing && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Editable Loan Terms
            </p>
          )}

          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-xs text-left">
              <tbody className="divide-y divide-border">
                {[
                  {
                    label: 'Loan Name *',
                    field: (
                      <input
                        className={inputCls}
                        type="text"
                        placeholder="e.g. Student Loan"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    ),
                  },
                  {
                    label: 'Lender / Bank',
                    field: (
                      <input
                        className={inputCls}
                        type="text"
                        placeholder="e.g. SBI, TVS Credit"
                        value={lender}
                        onChange={(e) => setLender(e.target.value)}
                      />
                    ),
                  },
                  {
                    label: 'Category',
                    field: (
                      <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
                        {LOAN_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    ),
                  },
                  {
                    label: 'Principal Amount (₹) *',
                    field: (
                      <input
                        className={inputCls}
                        type="number"
                        min="1"
                        step="any"
                        placeholder="e.g. 100000"
                        value={principal}
                        onChange={(e) => setPrincipal(e.target.value)}
                        required
                      />
                    ),
                  },
                  {
                    label: 'Interest Rate (% / year)',
                    field: (
                      <input
                        className={inputCls}
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="e.g. 10.5"
                        value={interestRate}
                        onChange={(e) => setInterestRate(e.target.value)}
                      />
                    ),
                  },
                  {
                    label: 'Tenure (Months)',
                    field: (
                      <input
                        className={inputCls}
                        type="number"
                        min="1"
                        placeholder="12"
                        value={tenureMonths}
                        onChange={(e) => setTenureMonths(e.target.value)}
                      />
                    ),
                  },
                  {
                    label: 'Start Date',
                    field: (
                      <input
                        className={inputCls}
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    ),
                  },
                  {
                    label: 'Custom Monthly EMI',
                    field: (
                      <input
                        className={inputCls}
                        type="number"
                        min="0"
                        step="any"
                        placeholder={preview.autoEmi > 0 ? `Auto: ₹${Math.round(preview.autoEmi)}` : 'Auto-calculated'}
                        value={customEmi}
                        onChange={(e) => setCustomEmi(e.target.value)}
                      />
                    ),
                  },
                  ...(isEditing
                    ? [
                        {
                          label: 'Status',
                          field: (
                            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
                              <option value="Active">Active</option>
                              <option value="Closed">Closed</option>
                            </select>
                          ),
                        },
                      ]
                    : []),
                  ...(!isEditing
                    ? [
                        {
                          label: 'Notes',
                          field: (
                            <textarea
                              className={`${inputCls} resize-y`}
                              rows={3}
                              placeholder="Account number, moratorium info, or reminders..."
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                            />
                          ),
                        },
                      ]
                    : []),
                ].map((row) => (
                  <tr key={row.label} className="align-middle">
                    <td className="px-4 py-2.5 w-2/5 sm:w-48 text-text-muted font-medium bg-surface-muted/40 border-r border-border/60">
                      {row.label}
                    </td>
                    <td className="px-3 py-2">{row.field}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Live EMI Preview */}
          <div className="grid grid-cols-3 gap-2 p-3.5 rounded-xl border border-border bg-surface-muted">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">Est. EMI</p>
              <p className="text-sm sm:text-base font-bold text-text mt-0.5">{formatINR(preview.emi)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">Total Interest</p>
              <p className="text-sm sm:text-base font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                {formatINR(preview.totalInterest)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">Total Payable</p>
              <p className="text-sm sm:text-base font-bold text-text mt-0.5">{formatINR(preview.totalPayable)}</p>
            </div>
          </div>

          {!isEditing && (
            <label className="flex items-center gap-2 text-xs text-text cursor-pointer select-none">
              <input
                type="checkbox"
                checked={generateSchedule}
                onChange={(e) => setGenerateSchedule(e.target.checked)}
                className="rounded border-border"
              />
              <span>Auto-generate {Math.max(1, Math.round(Number(tenureMonths) || 1))} monthly EMI installments</span>
            </label>
          )}

          {error && (
            <p className="text-xs font-medium text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-surface-muted text-text-muted hover:opacity-80 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-text text-bg hover:opacity-90 shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Add Loan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
