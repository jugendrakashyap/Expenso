import { useState, useEffect } from "react";
import axios from "axios";

export default function AddEntry({ setPopup, setToastMsg }) {
    const [amount, setAmount] = useState(0);
    const [date, setDate] = useState(0);
    const [incomeSource, setIncomeSource] = useState("");
    const [expenses, setExpenses] = useState([]);
    const [expense, setExpense] = useState("");
    const [expenseType, setExpenseType] = useState("");
    const [expensesType, setExpensesType] = useState([]);
    const [totalExpense, setTotalExpense] = useState(0);

    const handlePostRequest = (e) => {
        e.preventDefault();
        if (!amount, !date, !incomeSource) {
            return alert("Fill all required fields!");
        }
        axios.post("https://expenso-zvdm.onrender.com/entry", { amount, date, incomeSource, expenses, expensesType })
            .then(res => {
                setPopup("Toast");
                setToastMsg(res.data.message);
            })
            .catch(err => {
                setPopup("Toast");
                setToastMsg(err.message);
            })
        setInterval(() => window.location.reload(), 2000)
    }

    const addExpense = (e) => {
        e.preventDefault();
        console.log(expense, expenseType)
        if (!expense && !expenseType) {
            return alert("Field should not be empty!");
        }
        setExpenses([...expenses, expense]);
        setExpensesType([...expensesType, expenseType])
        setExpense("");
        setExpenseType("");
    }

    useEffect(() => {
        let sum = 0;
        expenses.map(item => {
            sum += parseInt(item);
            setTotalExpense(sum);
        })
    }, [expenses])

    const removeExpense = (expenseIndex) => {
        console.log(expenseIndex)
        setExpenses(() => expenses.filter((_, i) => i !== expenseIndex));
        setExpensesType(() => expensesType.filter((_, i) => i !== expenseIndex));
        console.log(expenses)
    };

    const reset = (e) => {
        e.preventDefault();
        setAmount(0);
        setDate(0);
        setIncomeSource("");
        setExpenses([]);
        setExpense("");
    }
    return (
        <div className='w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='min-w-1/2 m-5  bg-white border-2 border-gray-400/50 rounded-lg shadow-xl'>
                <div className='flex justify-between items-center'>
                    <h1 className='text-lg m-3 text-blue-800 font-semibold'>Add new entry</h1>
                    <button
                        className='w-10 h-10 border border-gray-400/40 rounded-lg m-3 text-3xl cursor-pointer pb-1'
                        onClick={() => {
                            setPopup("")
                        }}
                    >
                        ×
                    </button>
                </div>
                <form className='flex flex-col border-t-2 border-gray-400/50 rounded-lg px-20 py-10 gap-5' action="">
                    <div className='flex flex-wrap gap-5'>
                        <input
                            className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                            type="number"
                            name="amount"
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder='Enter amount'
                        />
                        <input
                            className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                            type="date"
                            name="date"
                            onChange={(e) => setDate(e.target.value)}
                        />
                        <select
                            className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                            name=""
                            onChange={(e) => setIncomeSource(e.target.value)}
                        >
                            <option value="">Select Income Source</option>
                            <option value="Bhai">Bhai</option>
                            <option value="Papa">Papa</option>
                            <option value="Renu">Renu</option>
                            <option value="Sister">Sister</option>
                        </select>
                    </div>

                    <div className='flex flex-wrap items-end gap-5 border-t-2 border-gray-400/50 pt-6 mt-4'>
                        <div className='flex flex-col gap-2'>
                            <label>Expense amount</label>
                            {expenses.map((item, index) =>
                                <div className='flex gap-1 items-center justify-between min-w-16' key={index}>
                                    <h1 className='bg-gray-200/60 px-3 py-2 w-full rounded-lg' key={index}>₹{item}</h1>
                                    <div className='text-xl px-3 py-1.5 rounded-lg text-red-600 hover:bg-gray-200 cursor-pointer' onClick={() => removeExpense(index)}>×</div>
                                </div>
                            )}
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type='number'
                                placeholder='Enter expense amount'
                                onChange={(e) => setExpense(e.target.value)}
                                value={expense}
                            />
                        </div>
                        <div className='flex flex-col gap-2'>
                            <label>Expense type</label>
                            {expensesType.map((item, index) =>
                                <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</h1>
                            )}
                            <select
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                name=""
                                onChange={(e) => setExpenseType(e.target.value)}
                                value={expenseType}
                            >
                                <option value="">Select expense type</option>
                                <option value="Petrol">Petrol</option>
                                <option value="Ration">Ration</option>
                                <option value="Home Essentials">Home Essentials</option>
                                <option value="Home Rent">Home Rent</option>
                                <option value="Vegetables">Vegetables</option>
                                <option value="Takeaway">Takeaway</option>
                            </select>
                        </div>
                        <div className='flex flex-col gap-1'>
                            <h1 className={totalExpense == amount ? "bg-gray-200/60 text-green-600 px-3 py-2 rounded-lg" : "bg-gray-200/60 text-red-600 px-3 py-2 rounded-lg"}
                            >
                                <span className='text-black'>Total = </span>₹{totalExpense}
                            </h1>
                            <label>Custom expense type (Optional)</label>
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type='text'
                                placeholder='Enter expense type'
                                onChange={(e) => setExpenseType(e.target.value)}
                            />
                        </div>
                        <button
                            className="rounded-lg h-fit px-4 py-2 bg-blue-500 text-white cursor-pointer"
                            onClick={addExpense}
                        >
                            Add
                        </button>
                    </div>

                    <div className='flex justify-between gap-2 border-t-2 border-gray-400/50 pt-6 mt-4'>
                        <button
                            className="rounded-lg px-4 py-2 bg-blue-600 text-white cursor-pointer"
                            onClick={reset}
                        >
                            Reset
                        </button>
                        <button
                            className="rounded-lg px-4 py-2 bg-green-600 text-white cursor-pointer"
                            onClick={handlePostRequest}
                        >
                            Add entry
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}