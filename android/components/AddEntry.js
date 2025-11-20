import { View, Text, TextInput, TouchableOpacity, Modal, FlatList, useColorScheme } from "react-native";
import { useState } from "react";
import axios from "axios";
import { Picker } from '@react-native-picker/picker';
import { lightTheme, darkTheme } from "../app/theme";

export default function AddEntry({ setPopup, setToastMsg, visible }) {
    const [mode, setMode] = useColorScheme();
    const [amount, setAmount] = useState(0);
    const [date, setDate] = useState(0);
    const [incomeSource, setIncomeSource] = useState("");
    const [expense, setExpense] = useState("")
    const [expenses, setExpenses] = useState([]);
    const [expenseDate, setExpenseDate] = useState([]);
    const [expenseDates, setExpenseDates] = useState([]);
    const [expenseType, setExpenseType] = useState("");
    const [expenseTypes, setExpenseTypes] = useState([]);
    const [expenseCategory, setExpenseCategory] = useState("")
    const [expenseCategories, setExpenseCategories] = useState([]);

    const handlePostRequest = (e) => {
        e.preventDefault();
        if (!amount, !date, !incomeSource) {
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

    const addExpense = (e) => {
        e.preventDefault();
        console.log(expense, expenseType)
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

    return (
        <Modal
            className='w-full h-screen bg-red-200 z-40 absolute top-24 flex justify-center items-center'
            transparent
            animationType='fade'
            visible={visible}
            onRequestClose={() => setVisible(false)}
        >
            <View className='h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-400/50'>
                <View className='bg-white rounded' style={{ backgroundColor: mode === "d" ? darkTheme.bg : lightTheme.bg }}>
                    <View className='flex flex-col rounded-lg px-3 w-96'>
                        <View className='flex flex-row border-b border-gray-400/50 p-2 justify-between items-center'>
                            <Text className='text-lg m-3 w-32 text-blue-800 font-semibold'>Add New Entry</Text>
                            <TouchableOpacity
                                className='w-10 h-10 flex items-center justify-center border border-gray-400 rounded pb-1'
                                onPress={() => {
                                    setPopup("")
                                }}
                            >
                                <Text className="text-4xl" style={{ color: mode === "d" ? darkTheme.text : lightTheme.text }}>×</Text>
                            </TouchableOpacity>
                        </View>
                        <View className='flex flex-row flex-wrap border-gray-400/50 justify-between rounded py-4 gap-3'>
                            <TextInput
                                className="border border-gray-400 rounded px-4 py-2 w-32 placeholder:text-gray-400"
                                type="number"
                                name="amount"
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder='Amount'
                            />
                            <TextInput
                                className="border border-gray-400 rounded px-4 py-2 w-48 placeholder:text-gray-400"
                                type="date"
                                name="date"
                                placeholder="Enter date"
                                onChange={(e) => setDate(e.target.value)}
                            />
                            <View className="border border-gray-400 pl-4 rounded w-full">
                                <Picker
                                    selectedValue={incomeSource}
                                    onValueChange={(value) => setIncomeSource(value)}>
                                    <Picker.Item color="gray" label="Income Source" value="" />
                                    <Picker.Item label="Bhai" value="Bhai" />
                                    <Picker.Item label="Papa" value="Papa" />
                                    <Picker.Item label="Renu" value="Renu" />
                                    <Picker.Item label="Sister" value="Sister" />
                                </Picker>
                            </View>
                        </View>
                        {/* <View className="border border-gray-400 rounded px-4 w-full">
                                <Picker
                                    selectedValue={incomeSource}
                                    onValueChange={(value) => setIncomeSource(value)}>
                                    <Picker.Item color="gray" label="Expense Type" value="" />
                                    <Picker.Item label="Bhai" value="Bhai" />
                                    <Picker.Item label="Papa" value="Papa" />
                                    <Picker.Item label="Renu" value="Renu" />
                                    <Picker.Item label="Sister" value="Sister" />
                                </Picker>
                            </View> */}

                        <View className='flex flex-row justify-between gap-1 border-t-2 border-gray-400/50 pt-6'>
                            <View className='flex flex-col w-16 gap-1'>
                                <Text>Exp Amt</Text>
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
                                <Text>Exp Date</Text>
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
                                <Text>Exp Type</Text>
                                <FlatList
                                    data={expenseTypes}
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
                                <Text>Exp Cate.</Text>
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
                        <View className='flex flex-row justify-between border-t-2 border-gray-200 pt-4 mt-4 gap-2 py-4'>
                            <TouchableOpacity
                                className="rounded px-4 py-2 bg-blue-600 text-white cursor-pointer"
                            >
                                <Text className="text-white">Reset</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="rounded px-4 py-2 bg-green-600 text-white cursor-pointer"
                                onPress={handlePostRequest}
                            >
                                <Text className="text-white">Add Entry</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </Modal >
    )
}