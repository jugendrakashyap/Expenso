import { useState } from "react";
import axios from "axios";

export default function AddEntry({ setPopup, setToastMsg }) {
    const [amount, setAmount] = useState(0);
    const [date, setDate] = useState(0);
    const [incomeSource, setIncomeSource] = useState("");
    const [remark, setRemark] = useState("N/A");
    const [expenses, setExpenses] = useState([]);
    const [expensesType, setExpensesType] = useState([]);

    const handlePostRequest = (e) => {
        e.preventDefault();
        if(!amount, !date, !incomeSource) {
            return alert("Fill all required fields!");
        }
        axios.post("https://expenso-zvdm.onrender.com/entry", { amount, date, incomeSource, remark })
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
                <form className='flex flex-wrap border-t-2 border-gray-400/50 rounded-lg px-20 py-10 gap-5' action="">
                    <input
                        className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                        type="number"
                        name="amount"
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder='Enter Ammount'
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
                    <input
                        className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                        type="text"
                        placeholder='Remark'
                        onChange={(e) => setRemark(e.target.value)}
                    />
                    <div className='flex gap-2'>
                        <button
                            className="rounded-lg px-4 py-2 bg-blue-600 text-white cursor-pointer"
                        >
                            Reset
                        </button>
                        <button
                            className="rounded-lg px-4 py-2 bg-green-600 text-white cursor-pointer"
                            onClick={handlePostRequest}
                        >
                            Add
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}