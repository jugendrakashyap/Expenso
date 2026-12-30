import { useState, useEffect } from 'react';
import axios from 'axios';

const inputCls = "border rounded-lg px-3 py-2 text-sm outline-none w-60";
const inputStyle = { borderColor: 'var(--border)', background: 'var(--input-bg)', color: 'var(--text)' };
const fieldBg = { background: 'var(--surface-muted)' };

export default function AddEntry({ setPopup, onSuccess, getHeaders }) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [incomeSource, setIncomeSource] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [expense, setExpense] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [expenseType, setExpenseType] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('');

  const totalExpense = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const handlePostRequest = (e) => {
    e.preventDefault();
    if (!amount || !date || !incomeSource) return alert('Fill all required fields!');
    axios.post(`${process.env.NEXT_PUBLIC_API_URL}/entry`, { amount, date, incomeSource, expenses }, getHeaders ? getHeaders() : {})
      .then(res => onSuccess(res.data.message))
      .catch(err => onSuccess(err.message));
  };

  const addExpense = (e) => {
    e.preventDefault();
    if (!expense || !expenseType) return alert('Field should not be empty!');
    setExpenses([...expenses, { amount: Number(expense), date: expenseDate || null, type: expenseType, category: expenseCategory }]);
    setExpense(''); setExpenseType(''); setExpenseDate(''); setExpenseCategory('');
  };

  const removeExpense = (i) => setExpenses(expenses.filter((_, idx) => idx !== i));

  const reset = (e) => {
    e.preventDefault();
    setAmount(''); setDate(''); setIncomeSource(''); setExpenses([]); setExpense(''); setExpenseType(''); setExpenseDate(''); setExpenseCategory('');
  };

  return (
    <div className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/40">
      <div className="min-w-1/2 m-5 border-2 rounded-xl shadow-xl overflow-y-auto max-h-screen" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex justify-between items-center px-5 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <h1 className="text-lg font-semibold text-blue-600">Add New Entry</h1>
          <button className="w-9 h-9 border rounded-lg text-2xl cursor-pointer flex items-center justify-center hover:opacity-70" style={{ borderColor: 'var(--border)' }} onClick={() => setPopup('')}>×</button>
        </div>

        <form className="flex flex-col px-10 py-6 gap-5">
          <div className="flex flex-wrap gap-4">
            <input className={inputCls} style={inputStyle} type="number" onChange={e => setAmount(e.target.value)} placeholder="Enter amount" value={amount} />
            <input className={inputCls} style={inputStyle} type="date" onChange={e => setDate(e.target.value)} value={date} />
            <select className={inputCls} style={inputStyle} onChange={e => setIncomeSource(e.target.value)} value={incomeSource}>
              <option value="">Select Income Source</option>
              {['Bhai', 'Papa', 'Renu', 'Sister', 'Student Loan', 'TVS Loan'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="flex flex-wrap items-end gap-4 border-t pt-5" style={{ borderColor: 'var(--border)' }}>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Expense Amount</label>
              {expenses.map((item, index) => (
                <div key={index} className="flex gap-1 items-center">
                  <span className="px-3 py-2 rounded-lg text-sm flex-1" style={fieldBg}>₹{item.amount}</span>
                  <button type="button" className="px-2 py-1 rounded-lg text-red-500 hover:opacity-70 cursor-pointer" onClick={() => removeExpense(index)}>×</button>
                </div>
              ))}
              <input className={inputCls} style={inputStyle} type="number" placeholder="Enter expense amount" onChange={e => setExpense(e.target.value)} value={expense} />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Expense Date</label>
              {expenses.map((item, index) => <span key={index} className="px-3 py-2 rounded-lg text-sm" style={fieldBg}>{item.date || '—'}</span>)}
              <input className={inputCls} style={inputStyle} type="date" onChange={e => setExpenseDate(e.target.value)} value={expenseDate} />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Expense Type</label>
              {expenses.map((item, index) => <span key={index} className="px-3 py-2 rounded-lg text-sm" style={fieldBg}>{item.type}</span>)}
              <input className={inputCls} style={inputStyle} type="text" placeholder="Enter expense type" onChange={e => setExpenseType(e.target.value)} value={expenseType} />
            </div>
            <div className="flex flex-col gap-2">
              <span className={`px-3 py-2 rounded-lg text-sm font-medium ${totalExpense == amount ? 'text-green-600' : 'text-red-500'}`} style={fieldBg}>
                Total = ₹{totalExpense}
              </span>
              <label className="text-sm font-medium">Category</label>
              {expenses.map((item, index) => <span key={index} className="px-3 py-2 rounded-lg text-sm" style={fieldBg}>{item.category}</span>)}
              <select className={inputCls} style={inputStyle} onChange={e => setExpenseCategory(e.target.value)} value={expenseCategory}>
                <option value="">Select category</option>
                {['Bike', 'Ration', 'Home Essentials', 'Home Rent', 'Grocery', 'Academic', 'Hostel', 'Laptop', 'Electricity Bill', 'Recharge', 'Other'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button
              className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-all hover:opacity-90 shadow-xs"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
              onClick={addExpense}
            >
              Add
            </button>
          </div>

          <div className="flex justify-between gap-2 border-t pt-5" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors border hover:opacity-75"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              onClick={reset}
            >
              Reset
            </button>
            <button
              type="button"
              className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-all hover:opacity-90 shadow-xs"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
              onClick={handlePostRequest}
            >
              Add Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
