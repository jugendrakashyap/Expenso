import { useEffect, useState } from 'react'
import axios from 'axios';
import { useSelector } from 'react-redux';

export default function EditEntry({ setPopup, setToastMsg, id, setId, entry }) {
    const mode = useSelector((state) => state.theme.mode);
    const [amount, setAmount] = useState(entry.amount);
    const unFormattedDate = new Date(entry.date);
    const formattedDate = [
        unFormattedDate.getFullYear(),
        String(unFormattedDate.getMonth() + 1).padStart(2, "0"), // month is 0-based
        String(unFormattedDate.getDate()).padStart(2, "0")
    ].join("-");
    const [date, setDate] = useState(formattedDate);
    const [incomeSource, setIncomeSource] = useState(entry.incomeSource);
    const [expenses, setExpenses] = useState(entry.expenses);
    const [expenseDates, setExpenseDates] = useState(entry.expenseDates);
    const [expenseTypes, setExpenseTypes] = useState(entry.expenseTypes);
    const [expenseCategories, setExpenseCategories] = useState(entry.expenseCategories);
    const [expense, setExpense] = useState("");
    const [expenseDate, setExpenseDate] = useState("N/A");
    const [expenseType, setExpenseType] = useState("");
    const [expenseCategory, setExpenseCategory] = useState("");
    const [totalExpense, setTotalExpense] = useState(0);

    const handlePostRequest = (e) => {
        e.preventDefault();
        axios.post("http://localhost:4000/update-entry", { id, amount, date, incomeSource, expenses, expenseDates, expenseTypes, expenseCategories })
            // axios.post("https://expenso-zvdm.onrender.com/update-entry", { id, amount, date, incomeSource, expenses, expenseDates, expenseTypes, expenseCategories })
            .then(res => {
                setPopup("Toast");
                setToastMsg(res.data.message);
            })
            .catch(err => {
                setPopup("Toast");
                setToastMsg(err.message);
            })
        setId("")
        setInterval(() => window.location.reload(), 2000);
    }

    const addExpense = (e) => {
        e.preventDefault();
        if (!expense && !expenseType) {
            return alert("Field should not be empty!");
        }
        setExpenses([...expenses, expense]);
        setExpenseDates([...expenseDates, expenseDate]);
        setExpenseTypes([...expenseTypes, expenseType]);
        setExpenseCategories([...expenseCategories, expenseCategory]);
        setExpense("");
        setExpenseType("");
        setExpenseDate("N/A");
        setExpenseCategory("");
    }

    useEffect(() => {
        let sum = 0;
        expenses.map(item => {
            sum += parseInt(item);
            setTotalExpense(sum);
        })
    }, [expenses])

    const removeExpense = (expenseIndex) => {
        setExpenses(() => expenses.filter((_, i) => i !== expenseIndex));
        setExpenseDates(() => expenseDates.filter((_, i) => i !== expenseIndex));
        setExpenseTypes(() => expenseTypes.filter((_, i) => i !== expenseIndex));
        setExpenseCategories(() => expenseCategories.filter((_, i) => i !== expenseIndex));
    };

    return (
        <div className='w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='min-w-1/2 m-5 border-2 border-gray-400/50 rounded-lg shadow-xl' style={{ backgroundColor: mode === "dark" ? "black" : "white" }}>
                <div className='flex justify-between items-center'>
                    <h1 className='text-lg m-3 text-blue-800 font-semibold'>Edit entry</h1>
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
                        <div className='flex flex-col gap-1'>
                            <label>Amount</label>
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type="number"
                                name="amount"
                                onChange={(e) => setAmount(Number(e.target.value))}
                                placeholder='Enter Ammount'
                                value={amount}
                            />
                        </div>
                        <div className='flex flex-col gap-1'>
                            <label>Date</label>
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type="date"
                                name="date"
                                onChange={(e) => setDate(e.target.value)}
                                value={date}
                            />
                        </div>
                        <div className='flex flex-col gap-1'>
                            <label>Income Source</label>
                            <select
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                name=""
                                onChange={(e) => setIncomeSource(e.target.value)}
                                value={incomeSource}
                            >
                                <option value="">Select Income Source</option>
                                <option value="Bhai">Bhai</option>
                                <option value="Papa">Papa</option>
                                <option value="Renu">Renu</option>
                                <option value="Sister">Sister</option>
                            </select>
                        </div>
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
                            <label>Expense Date</label>
                            {expenseDates.map((item, index) =>
                                <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</h1>
                            )}
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type="date"
                                name="expenseDate"
                                onChange={(e) => setExpenseDate(e.target.value)}
                                value={expenseDate}
                            />
                        </div>
                        <div className='flex flex-col gap-1'>
                            <label>Expense type</label>
                            {expenseTypes.map((item, index) =>
                                <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</h1>
                            )}
                            <input
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                type='text'
                                placeholder='Enter expense type'
                                onChange={(e) => setExpenseType(e.target.value)}
                                value={expenseType}
                            />
                        </div>
                        <div className='flex flex-col gap-2'>
                            <h1 className={totalExpense == amount ? "bg-gray-200/60 text-green-600 px-3 py-2 rounded-lg" : "bg-gray-200/60 text-red-600 px-3 py-2 rounded-lg"}
                            >
                                <span className='text-black'>Total = </span>₹{totalExpense}
                            </h1>
                            <label>Expense Category</label>
                            {expenseCategories.map((item, index) =>
                                <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</h1>
                            )}
                            <select
                                className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                name=""
                                onChange={(e) => setExpenseCategory(e.target.value)}
                                value={expenseCategory}
                            >
                                <option value="">Select expense type</option>
                                <option value="Petrol">Petrol</option>
                                <option value="Ration">Ration</option>
                                <option value="Home Essentials">Home Essentials</option>
                                <option value="Home Rent">Home Rent</option>
                                <option value="Other">Other</option>
                            </select>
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
                        >
                            Reset
                        </button>
                        <button
                            className="rounded-lg px-4 py-2 bg-green-600 text-white cursor-pointer"
                            onClick={handlePostRequest}
                        >
                            Update
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
