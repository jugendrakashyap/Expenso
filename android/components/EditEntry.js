import { View, Text, TextInput, TouchableOpacity, Modal, FlatList } from 'react-native';
import { useState } from 'react'
import axios from 'axios';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../app/theme';

export default function EditEntry({ setPopup, setToastMsg, visible, setVisible, id, setId, entry }) {
    const [mode, setMode] = useColorScheme();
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
    const [expense, setExpense] = useState("");
    const [expensesType, setExpensesType] = useState(entry.expensesType);
    const [expenseType, setExpenseType] = useState("");
    const [expenseDate, setExpenseDate] = useState("N/A");
    const [expenseDates, setExpenseDates] = useState(entry.expenseDates);
    const [expenseCategories, setExpenseCategories] = useState(entry.expenseCategories);
    const [expenseCategory, setExpenseCategory] = useState("");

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
                    <View className='min-w-1/2 m-5 border-2 border-gray-400/50 rounded-lg shadow-xl' style={{ backgroundColor: mode === "d" ? darkTheme.bg : lightTheme.bg }}>
                        <View className='flex flex-row border-b-2 border-gray-400/50 px-4 py-2 justify-between items-center'>
                            <Text className='text-lg text-blue-800 font-semibold'>Edit entry</Text>
                            <TouchableOpacity
                                className='w-10 h-10 flex items-center justify-center border border-gray-400 rounded pb-1'
                                onPress={() => {
                                    setPopup("")
                                }}
                            >
                                <Text className="text-4xl" style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}>×</Text>
                            </TouchableOpacity>
                        </View>
                        <View className='flex flex-col rounded-lg px-3 w-96 py-3'>
                            <View className='flex flex-wrap justify-between gap-2'>
                                <View className='flex flex-row justify-between items-center gap-1'>
                                    <Text style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}>Amount</Text>
                                    <TextInput
                                        className="border border-gray-400 rounded px-4 py-2 w-60 placeholder:text-gray-400"
                                        style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}
                                        name="amount"
                                        type="number"
                                        onChange={(e) => setAmount(Number(e.target.value))}
                                        placeholder='Enter Amount'
                                        value={amount}
                                    />
                                </View>
                                <View className='flex flex-row justify-between items-center gap-1'>
                                    <Text style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}>Date</Text>
                                    <TextInput
                                        className="border border-gray-400 rounded px-4 py-2 w-60 placeholder:text-gray-400"
                                        style={{ color : mode === "d" ? darkTheme.text : lightTheme.text }}
                                        type="date"
                                        name="date"
                                        placeholder='Enter Date'
                                        onChange={(e) => setDate(e.target.value)}
                                        value={date}
                                    />
                                </View>
                                <View className='flex flex-row justify-between items-center gap-1'>
                                    <Text style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}>Source</Text>
                                    <TextInput
                                        className="border border-gray-400 rounded px-4 py-2 w-60 placeholder:text-gray-400"
                                        style={{ color : mode === "d" ? darkTheme.text : lightTheme.text }}
                                        name="IncomeSource"
                                        type="text"
                                        placeholder='Enter Income Source'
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
                            </View>

                            <View className='flex flex-row justify-between gap-1 border-t-2 border-gray-400/50 pt-6 mt-4'>
                                <View className='flex flex-col w-16 gap-1'>
                                    <Text style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}>Exp Amt</Text>
                                    <FlatList
                                        data={expenses}
                                        renderItem={({ item }) => <Text className='bg-gray-200/60 px-2 py-1 mt-1 rounded'>{item}</Text>}
                                        keyExtractor={(item, index) => index.toString()}
                                    />
                                    <TextInput
                                        className="border border-gray-400 rounded px-2 py-2 mt-2 w-16 placeholder:text-gray-400"
                                        type='number'
                                        placeholder='Exp'
                                        onChange={(e) => setExpense(e.target.value)}
                                        value={expense}
                                    />
                                </View>
                                <View className='flex flex-col w-26 gap-1'>
                                    <Text style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}>Exp Date</Text>
                                    <FlatList
                                        data={expenseDates}
                                        renderItem={({ item }) => <Text className='bg-gray-200/60 px-2 py-1 mt-1 rounded'>{item}</Text>}
                                        keyExtractor={(item, index) => index.toString()}
                                    />
                                    <TextInput
                                        className="border border-gray-400 rounded px-2 py-2 mt-2 w-26 placeholder:text-gray-400"
                                        type='number'
                                        placeholder='Exp Date'
                                        onChange={(e) => setExpense(e.target.value)}
                                    // value={expenseDate}
                                    />
                                </View>
                                <View className='flex flex-col w-26 gap-2'>
                                    <Text style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}>Exp Type</Text>
                                    <FlatList
                                        data={expensesType}
                                        renderItem={({ item }) => <Text className='bg-gray-200/60 px-3 py-1 rounded-lg'>{item}</Text>}
                                        keyExtractor={(item, index) => index.toString()}
                                    />
                                    <TextInput
                                        className="border border-gray-400 rounded px-2 py-2 mt-2 w-26 placeholder:text-gray-400"
                                        name="expenseType"
                                        type='text'
                                        placeholder='Exp Type'
                                        onChange={(e) => setExpenseType(e.target.value)}
                                        value={expenseType}
                                    />
                                </View>
                                <View className='flex flex-col w-26 gap-1'>
                                    <Text style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}>Exp Cate.</Text>
                                    <FlatList
                                        data={expenseCategories}
                                        renderItem={({ item }) => <Text className='bg-gray-200/60 px-2 py-1 mt-1 rounded'>{item}</Text>}
                                        keyExtractor={(item, index) => index.toString()}
                                    />
                                    <TextInput
                                        className="border border-gray-400 rounded px-2 py-2 mt-2 w-26 placeholder:text-gray-400"
                                        name="expenseType"
                                        type='text'
                                        placeholder='Exp Type'
                                        onChange={(e) => setExpenseCategory(e.target.value)}
                                        // value={expenseType}
                                    />
                                </View>
                            </View>
                            <TouchableOpacity
                                className="rounded-lg h-fit flex items-center px-4 py-2 mt-3 bg-blue-500 text-white cursor-pointer"
                                onClick={addExpense}
                            >
                                <Text className="text-white">Add</Text>
                            </TouchableOpacity>

                            <View className='flex flex-row justify-between gap-2 border-t-2 border-gray-400/50 pt-4 mt-4'>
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
