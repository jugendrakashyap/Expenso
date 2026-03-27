import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

export default function AddEntry({ setPopup, onSuccess }) {
  const mode = useSelector((state) => state.theme.mode);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [incomeSource, setIncomeSource] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [expenseDates, setExpenseDates] = useState([]);
  const [expenseTypes, setExpenseTypes] = useState([]);
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [expense, setExpense] = useState('');
  const [expenseDate, setExpenseDate] = useState('N/A');
  const [expenseType, setExpenseType] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('');
  const [totalExpense, setTotalExpense] = useState(0);

  useEffect(() => {
    setTotalExpense(expenses.reduce((sum, item) => sum + parseInt(item) || 0, 0));
  }, [expenses]);

  const handlePostRequest = (e) => {
    e.preventDefault();
    if (!amount || !date || !incomeSource) return alert('Fill all required fields!');
    axios.post(`${process.env.NEXT_PUBLIC_API_URL}/entry`, { amount, date, incomeSource, expenses, expenseDates, expenseTypes, expenseCategories })
      .then(res => onSuccess(res.data.message))
      .catch(err => onSuccess(err.message));
  };

  const addExpense = (e) => {
    e.preventDefault();
    if (!expense || !expenseType) return alert('Field should not be empty!');
    setExpenses([...expenses, expense]);
    setExpenseDates([...expenseDates, expenseDate]);
    setExpenseTypes([...expenseTypes, expenseType]);
    setExpenseCategories([...expenseCategories, expenseCategory]);
    setExpense(''); setExpenseType(''); setExpenseDate('N/A'); setExpenseCategory('');
  };

  const removeExpense = (i) => {
    setExpenses(expenses.filter((_, idx) => idx !== i));
    setExpenseTypes(expenseTypes.filter((_, idx) => idx !== i));
    setExpenseDates(expenseDates.filter((_, idx) => idx !== i));
    setExpenseCategories(expenseCategories.filter((_, idx) => idx !== i));
  };

  const reset = (e) => {
    e.preventDefault();
    setAmount(''); setDate(''); setIncomeSource(''); setExpenses([]); setExpense('');
  };

  return (
    <div className='w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
      <div className='min-w-1/2 m-5 bg-white border-2 border-gray-400/50 rounded-lg shadow-xl' style={{ backgroundColor: mode === 'dark' ? 'black' : 'white' }}>
        <div className='flex justify-between items-center'>
          <h1 className='text-lg m-3 text-blue-800 font-semibold'>Add new entry</h1>
          <button className='w-10 h-10 border border-gray-400/40 rounded-lg m-3 text-3xl cursor-pointer pb-1' onClick={() => setPopup('')}>×</button>
        </div>
        <form className='flex flex-col border-t-2 border-gray-400/50 rounded-lg px-20 py-10 gap-5'>
          <div className='flex flex-wrap gap-5'>
            <input className="border border-gray-400 rounded-lg px-4 py-2 w-60" type="number" onChange={(e) => setAmount(e.target.value)} placeholder='Enter amount' value={amount} />
            <input className="border border-gray-400 rounded-lg px-4 py-2 w-60" type="date" onChange={(e) => setDate(e.target.value)} value={date} />
            <select className="border border-gray-400 rounded-lg px-4 py-2 w-60" onChange={(e) => setIncomeSource(e.target.value)} value={incomeSource}>
              <option value="">Select Income Source</option>
              {['Bhai','Papa','Renu','Sister'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className='flex flex-wrap items-end gap-5 border-t-2 border-gray-400/50 pt-6 mt-4'>
            <div className='flex flex-col gap-2'>
              <label>Expense amount</label>
              {expenses.map((item, index) => (
                <div className='flex gap-1 items-center justify-between min-w-16' key={index}>
                  <h1 className='bg-gray-200/60 px-3 py-2 w-full rounded-lg'>₹{item}</h1>
                  <div className='text-xl px-3 py-1.5 rounded-lg text-red-600 hover:bg-gray-200 cursor-pointer' onClick={() => removeExpense(index)}>×</div>
                </div>
              ))}
              <input className="border border-gray-400 rounded-lg px-4 py-2 w-60" type='number' placeholder='Enter expense amount' onChange={(e) => setExpense(e.target.value)} value={expense} />
            </div>
            <div className='flex flex-col gap-2'>
              <label>Expense Date</label>
              {expenseDates.map((item, index) => <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</h1>)}
              <input className="border border-gray-400 rounded-lg px-4 py-2 w-60" type="date" onChange={(e) => setExpenseDate(e.target.value)} value={expenseDate} />
            </div>
            <div className='flex flex-col gap-1'>
              <label>Expense type</label>
              {expenseTypes.map((item, index) => <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</h1>)}
              <input className="border border-gray-400 rounded-lg px-4 py-2 w-60" type='text' placeholder='Enter expense type' onChange={(e) => setExpenseType(e.target.value)} value={expenseType} />
            </div>
            <div className='flex flex-col gap-2'>
              <h1 className={totalExpense == amount ? 'bg-gray-200/60 text-green-600 px-3 py-2 rounded-lg' : 'bg-gray-200/60 text-red-600 px-3 py-2 rounded-lg'}>
                <span className='text-black'>Total = </span>₹{totalExpense}
              </h1>
              <label>Expense Category</label>
              {expenseCategories.map((item, index) => <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</h1>)}
              <select className="border border-gray-400 rounded-lg px-4 py-2 w-60" onChange={(e) => setExpenseCategory(e.target.value)} value={expenseCategory}>
                <option value="">Select expense type</option>
                {['Petrol','Ration','Home Essentials','Home Rent','Grocery','Other'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button className="rounded-lg h-fit px-4 py-2 bg-blue-500 text-white cursor-pointer" onClick={addExpense}>Add</button>
          </div>

          <div className='flex justify-between gap-2 border-t-2 border-gray-400/50 pt-6 mt-4'>
            <button className="rounded-lg px-4 py-2 bg-blue-600 text-white cursor-pointer" onClick={reset}>Reset</button>
            <button className="rounded-lg px-4 py-2 bg-green-600 text-white cursor-pointer" onClick={handlePostRequest}>Add entry</button>
          </div>
        </form>
      </div>
    </div>
  );
}
