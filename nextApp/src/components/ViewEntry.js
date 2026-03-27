import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function ViewEntry({ setPopup, entry, setId }) {
    const mode = useSelector((state) => state.theme.mode);
    const [totalExpense, setTotalExpense] = useState(0);
    const formattedDate = new Date(entry.date).toLocaleDateString('en-IN', {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

    useEffect(() => {
        let sum = 0;
        entry?.expenses.map(item => {
            sum += parseInt(item);
            setTotalExpense(sum);
        })
    }, [entry.expenses])

    return (
        <div className='w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='min-w-1/2 m-5 border-2 border-gray-400/50 rounded-lg shadow-xl' style={{ backgroundColor: mode === "dark" ? "black" : "white" }}>
                <div className='flex justify-between items-center'>
                    <h1 className='text-lg m-3 text-blue-800 font-semibold'>View entry</h1>
                    <button
                        className='w-10 h-10 border border-gray-400/40 rounded-lg m-3 text-3xl cursor-pointer pb-1'
                        onClick={() => {
                            setPopup("")
                        }}
                    >
                        ×
                    </button>
                </div>
                <div className='flex flex-col border-t-2 border-gray-400/50 rounded-lg px-20 py-10 gap-5'>
                    <div className='flex gap-5'>
                        <div className='flex flex-col gap-1'>
                            <label>Amount</label>
                            <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg'>₹{entry.amount}</h1>
                        </div>
                        <div className='flex flex-col gap-1'>
                            <label>Date</label>
                            <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg'>{formattedDate}</h1>
                        </div>
                        <div className='flex flex-col gap-1'>
                            <label>Income Source</label>
                            <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg'>{entry.incomeSource}</h1>
                        </div>
                    </div>

                    <div className='flex gap-5 border-t-2 border-gray-400/50 pt-6 mt-4'>
                        <div className='flex flex-col gap-2'>
                            <label>Expense amount</label>
                            {(entry.expenses).map((item, index) =>
                                <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>₹{item}</h1>
                            )}
                            <div className="border-t border-black pt-2">
                                <h1 className={totalExpense == entry.amount ? "bg-gray-200/60 text-green-600 px-3 py-2 rounded-lg" : "bg-gray-200/60 text-red-600 px-3 py-2 rounded-lg"}
                                >
                                    <span className='text-black'>Total = </span>₹{totalExpense}
                                </h1>
                            </div>
                        </div>
                        <div className='flex flex-col gap-2'>
                            <label>Expense Date</label>
                            {(entry.expenseDates).map((item, index) =>
                                <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</h1>
                            )}
                        </div>
                        <div className='flex flex-col gap-2'>
                            <label>Expense type</label>
                            {(entry.expenseTypes).map((item, index) =>
                                <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</h1>
                            )}
                        </div>
                        <div className='flex flex-col gap-2'>
                            <label>Expense Category</label>
                            {(entry.expenseCategories).map((item, index) =>
                                <h1 className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</h1>
                            )}
                        </div>
                    </div>
                    <div className='flex justify-end gap-3 px-20 py-5 border-t-2 border-gray-400/50'>
                        <button
                            className='px-4 py-2 rounded-lg bg-green-600 text-white cursor-pointer'
                            onClick={() => { setId(entry._id); setPopup('EditEntry'); }}
                        >
                            Edit
                        </button>
                        <button
                            className='px-4 py-2 rounded-lg bg-red-600 text-white cursor-pointer'
                            onClick={() => { setId(entry._id); setPopup('DeleteEntry'); }}
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}