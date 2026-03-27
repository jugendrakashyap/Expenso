import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const INCOME_SOURCES = ['Bhai', 'Papa', 'Renu', 'Sister'];
const EXPENSE_CATEGORIES = ['Petrol', 'Ration', 'Home Essentials', 'Home Rent', 'Grocery', 'Other'];

const inputStyle = { borderColor: 'var(--border)', background: 'var(--input-bg)', color: 'var(--text)' };
const inputCls = "border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 w-full";

function formatDateForInput(dateStr) {
  const d = new Date(dateStr);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

export default function EditEntry({ setPopup, onSuccess, id, setId, entry }) {
  const [amount, setAmount] = useState(entry.amount);
  const [date, setDate] = useState(formatDateForInput(entry.date));
  const [incomeSource, setIncomeSource] = useState(entry.incomeSource);

  const [expenses, setExpenses] = useState(entry.expenses);
  const [expenseDates, setExpenseDates] = useState(entry.expenseDates);
  const [expenseTypes, setExpenseTypes] = useState(entry.expenseTypes);
  const [expenseCategories, setExpenseCategories] = useState(entry.expenseCategories);

  const [newExpense, setNewExpense] = useState('');
  const [newExpenseDate, setNewExpenseDate] = useState('');
  const [newExpenseType, setNewExpenseType] = useState('');
  const [newExpenseCategory, setNewExpenseCategory] = useState('');
  const [rowError, setRowError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const totalExpense = useMemo(
    () => expenses.reduce((sum, item) => sum + (parseInt(item) || 0), 0),
    [expenses]
  );
  const isBalanced = totalExpense === Number(amount);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setPopup('View'); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPopup]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !date || !incomeSource) return;
    setSubmitting(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/update-entry`, {
        id, amount, date, incomeSource, expenses, expenseDates, expenseTypes, expenseCategories,
      });
      setId('');
      onSuccess(res.data.message);
    } catch (err) {
      setId('');
      onSuccess(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const addExpenseRow = (e) => {
    e.preventDefault();
    if (!newExpense) return setRowError('Amount is required');
    if (!newExpenseType) return setRowError('Type is required');
    setRowError('');
    setExpenses([...expenses, newExpense]);
    setExpenseDates([...expenseDates, newExpenseDate || 'N/A']);
    setExpenseTypes([...expenseTypes, newExpenseType]);
    setExpenseCategories([...expenseCategories, newExpenseCategory]);
    setNewExpense(''); setNewExpenseDate(''); setNewExpenseType(''); setNewExpenseCategory('');
  };

  const removeExpenseRow = (i) => {
    setExpenses(expenses.filter((_, idx) => idx !== i));
    setExpenseDates(expenseDates.filter((_, idx) => idx !== i));
    setExpenseTypes(expenseTypes.filter((_, idx) => idx !== i));
    setExpenseCategories(expenseCategories.filter((_, idx) => idx !== i));
  };

  return (
    <div
      className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/50"
      onClick={(e) => { if (e.target === e.currentTarget) setPopup('View'); }}
    >
      <div
        className="w-full max-w-3xl mx-4 border rounded-2xl shadow-2xl overflow-hidden"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)', maxHeight: '90vh' }}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h1 className="text-lg font-bold">Edit Entry</h1>
          <button
            className="w-8 h-8 border rounded-lg text-xl cursor-pointer flex items-center justify-center transition-opacity hover:opacity-60"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => setPopup('View')}
            aria-label="Close"
          >×</button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 64px)' }}>

          {/* Income fields */}
          <div className="px-6 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
            <p className="text-xs font-semibold uppercase mb-3" style={{ color: 'var(--text-muted)' }}>Income</p>
            <div className="flex flex-wrap gap-4">
              <div className="flex flex-col gap-1 flex-1 min-w-40">
                <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Amount (₹)</label>
                <input
                  className={inputCls}
                  style={inputStyle}
                  type="number"
                  min="0"
                  required
                  value={amount}
                  onChange={e => setAmount(Number(e.target.value))}
                />
              </div>
              <div className="flex flex-col gap-1 flex-1 min-w-40">
                <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Date</label>
                <input
                  className={inputCls}
                  style={inputStyle}
                  type="date"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1 flex-1 min-w-40">
                <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Income Source</label>
                <select
                  className={inputCls}
                  style={inputStyle}
                  required
                  value={incomeSource}
                  onChange={e => setIncomeSource(e.target.value)}
                >
                  <option value="">Select source</option>
                  {INCOME_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Expense table */}
          <div className="px-6 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>Expenses</p>
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{
                  background: isBalanced ? 'rgba(22,163,74,0.12)' : 'rgba(220,38,38,0.1)',
                  color: isBalanced ? '#16a34a' : '#dc2626',
                }}
              >
                ₹{totalExpense} / ₹{amount} {isBalanced ? '✓' : ''}
              </span>
            </div>

            {expenses.length > 0 && (
              <div className="rounded-xl overflow-hidden border mb-4" style={{ borderColor: 'var(--border)' }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ background: 'var(--surface-muted)', borderBottom: '1px solid var(--border)' }}>
                      {['#', 'Amount', 'Date', 'Type', 'Category', ''].map(h => (
                        <th key={h} className="px-3 py-2 text-left text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((amt, i) => (
                      <tr key={i} style={{ borderBottom: i < expenses.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <td className="px-3 py-2.5 text-xs" style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                        <td className="px-3 py-2.5 font-semibold">₹{amt}</td>
                        <td className="px-3 py-2.5 text-xs" style={{ color: 'var(--text-muted)' }}>{expenseDates[i] || '—'}</td>
                        <td className="px-3 py-2.5 text-xs">{expenseTypes[i] || '—'}</td>
                        <td className="px-3 py-2.5 text-xs">{expenseCategories[i] || '—'}</td>
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            className="text-red-500 hover:opacity-70 cursor-pointer text-base leading-none"
                            onClick={() => removeExpenseRow(i)}
                            aria-label="Remove expense"
                          >×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Add new expense row */}
            <div className="rounded-xl border p-4" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
              <p className="text-xs font-medium mb-3" style={{ color: 'var(--text-muted)' }}>Add expense</p>
              <div className="flex flex-wrap gap-3 items-end">
                <div className="flex flex-col gap-1 min-w-32">
                  <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Amount (₹)</label>
                  <input className={inputCls} style={inputStyle} type="number" min="0" placeholder="0" value={newExpense} onChange={e => setNewExpense(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1 min-w-36">
                  <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Date</label>
                  <input className={inputCls} style={inputStyle} type="date" value={newExpenseDate} onChange={e => setNewExpenseDate(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1 min-w-36">
                  <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Type</label>
                  <input className={inputCls} style={inputStyle} type="text" placeholder="e.g. Grocery" value={newExpenseType} onChange={e => setNewExpenseType(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1 min-w-40">
                  <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Category</label>
                  <select className={inputCls} style={inputStyle} value={newExpenseCategory} onChange={e => setNewExpenseCategory(e.target.value)}>
                    <option value="">Select category</option>
                    {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <button
                  type="button"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer transition-colors whitespace-nowrap"
                  onClick={addExpenseRow}
                >
                  + Add Row
                </button>
              </div>
              {rowError && <p className="text-red-500 text-xs mt-2">{rowError}</p>}
            </div>
          </div>

          {/* Footer actions */}
          <div className="flex justify-between items-center px-6 py-4">
            <button
              type="button"
              className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors border"
              style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
              onClick={() => setPopup('View')}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium cursor-pointer transition-colors"
            >
              {submitting ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
