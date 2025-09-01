import { View, Text, TextInput, TouchableOpacity, Modal } from 'react-native';
import { useState } from 'react'
import axios from 'axios';

export default function EditEntry({ setPopup, setToastMsg, visible, setVisible, id, setId, entry }) {
    const [amount, setAmount] = useState(entry.amount);
    const unFormattedDate = new Date(entry.date);
    const formattedDate = [
        unFormattedDate.getFullYear(),
        String(unFormattedDate.getMonth() + 1).padStart(2, "0"), // month is 0-based
        String(unFormattedDate.getDate()).padStart(2, "0")
    ].join("-");
    const [date, setDate] = useState(formattedDate);
    const [incomeSource, setIncomeSource] = useState(entry.incomeSource);
    const [remark, setRemark] = useState("N/A");
    const [expenses, setExpenses] = useState(entry.expenses);
    const [expense, setExpense] = useState("");
    const [expensesType, setExpensesType] = useState(entry.expensesType);
    const [expenseType, setExpenseType] = useState("");

    const handlePostRequest = (e) => {
        e.preventDefault();
        axios.post("https://expenso-zvdm.onrender.com/update-entry", { id, amount, date, incomeSource, remark, expenses, expensesType })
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
        setExpensesType([...expensesType, expenseType])
        setExpense("");
        setExpenseType("");
    }
    return (
        <Modal
            className='w-full h-screen bg-red-200 z-40 absolute top-24 flex justify-center items-center'
            transparent
            animationType='fade'
            visible={visible}
            onRequestClose={() => setVisible(false)}
        >
            <View className='h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-400/50'>
                <View className='w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
                    <View className='min-w-1/2 m-5 bg-white border-2 border-gray-400/50 rounded-lg shadow-xl'>
                        <View className='flex flex-row border-b-2 border-gray-400/50 p-2 justify-between items-center'>
                            <Text className='text-lg text-blue-800 font-semibold'>Edit entry</Text>
                            <TouchableOpacity
                                className='w-10 h-10 flex items-center justify-center border border-gray-400 rounded-lg pb-1'
                                onPress={() => {
                                    setPopup("")
                                }}
                            >
                                <Text className="text-4xl">×</Text>
                            </TouchableOpacity>
                        </View>
                        <View className='flex flex-col rounded-lg px-5 w-96 py-3'>
                            <View className='flex flex-wrap justify-between gap-2'>
                                <View className='flex flex-row justify-between items-center gap-1'>
                                    <Text>Amount</Text>
                                    <TextInput
                                        className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                        type="number"
                                        name="amount"
                                        onChange={(e) => setAmount(Number(e.target.value))}
                                        placeholder='Enter Amount'
                                        value={amount}
                                    />
                                </View>
                                <View className='flex flex-row justify-between items-center gap-1'>
                                    <Text>Date</Text>
                                    <TextInput
                                        className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                        type="date"
                                        name="date"
                                        onChange={(e) => setDate(e.target.value)}
                                        value={date}
                                    />
                                </View>
                                <View className='flex flex-row justify-between items-center gap-1'>
                                    <Text>Source</Text>
                                    <TextInput
                                        className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                        name=""
                                        onChange={(e) => setIncomeSource(e.target.value)}
                                        value={incomeSource}
                                    >
                                        {/* <option value="">Select Income Source</option>
                                        <option value="Bhai">Bhai</option>
                                        <option value="Papa">Papa</option>
                                        <option value="Renu">Renu</option>
                                        <option value="Sister">Sister</option> */}
                                    </TextInput>
                                </View>
                                <View className='flex flex-row justify-between items-center gap-1'>
                                    <Text>Remark</Text>
                                    <TextInput
                                        className="border border-gray-400 rounded-lg px-4 py-2 w-60"
                                        type="text"
                                        placeholder='Enter remark'
                                        onChange={(e) => setRemark(e.target.value)}
                                        value={remark}
                                    />
                                </View>
                            </View>

                            <View className='flex flex-row justify-between gap-5 border-t-2 border-gray-400/50 pt-6 mt-4'>
                                <View className='flex flex-col w-32 gap-2'>
                                    <Text>Expense amount</Text>
                                    {expenses.map((item, index) =>
                                        <Text className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</Text>
                                    )}
                                    <TextInput
                                        className="border border-gray-400 rounded-lg px-2 py-2 w-32"
                                        type='number'
                                        placeholder='Expense amount'
                                        onChange={(e) => setExpense(e.target.value)}
                                        value={expense}
                                    />
                                </View>
                                <View className='flex flex-col w-1/2 gap-2'>
                                    <Text>Expense type</Text>
                                    {expensesType.map((item, index) =>
                                        <Text className='bg-gray-200/60 px-3 py-2 rounded-lg' key={index}>{item}</Text>
                                    )}
                                    <TextInput
                                        className="border border-gray-400 rounded-lg px-4 py-2 w-full"
                                        name=""
                                        placeholder='Expense type'
                                        onChange={(e) => setExpenseType(e.target.value)}
                                        value={expenseType}
                                    >
                                        {/* <option value="">Select expense type</option>
                                        <option value="Petrol">Petrol</option>
                                        <option value="Ration">Ration</option>
                                        <option value="Home Essentials">Home Essentials</option>
                                        <option value="Home Rent">Home Rent</option>
                                        <option value="Vegetables">Vegetables</option>
                                        <option value="Takeaway">Takeaway</option> */}
                                    </TextInput>
                                    <Text>Custom expense type (Optional)</Text>
                                    <TextInput
                                        className="border border-gray-400 rounded-lg px-4 py-2 w-full"
                                        type='text'
                                        placeholder='Enter expense type'
                                        onChange={(e) => setExpenseType(e.target.value)}
                                        value={expenseType}
                                    />
                                    <TouchableOpacity
                                        className="rounded-lg h-fit flex items-center px-4 py-2 bg-blue-500 text-white cursor-pointer"
                                        onClick={addExpense}
                                    >
                                        <Text className="text-white">Add</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View className='flex flex-row justify-between gap-2 border-t-2 border-gray-400/50 pt-6 mt-4'>
                                <TouchableOpacity
                                    className="rounded-lg px-4 py-2 bg-blue-600 text-white cursor-pointer"
                                >
                                    <Text className="text-white">Reset</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    className="rounded-lg px-4 py-2 bg-green-600 text-white cursor-pointer"
                                    onClick={handlePostRequest}
                                >
                                    <Text className="text-white">Update</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    )
}
