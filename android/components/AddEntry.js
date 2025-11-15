import { View, Text, TextInput, TouchableOpacity, Modal } from "react-native";
import { useState } from "react";
import axios from "axios";
import { Picker } from '@react-native-picker/picker';

export default function AddEntry({ setPopup, setToastMsg, visible }) {
    const [amount, setAmount] = useState(0);
    const [date, setDate] = useState(0);
    const [incomeSource, setIncomeSource] = useState("");
    const [remark, setRemark] = useState("N/A");
    const [expenses, setExpenses] = useState([]);
    const [expensesType, setExpensesType] = useState([]);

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
    return (
        <Modal
            className='w-full h-screen bg-red-200 z-40 absolute top-24 flex justify-center items-center'
            transparent
            animationType='fade'
            visible={visible}
            onRequestClose={() => setVisible(false)}
        >
            <View className='h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-400/50'>
                <View className='m-5  bg-white rounded'>
                    <View className='flex flex-row border-b border-gray-400/50 p-2 justify-between items-center'>
                        <Text className='text-lg m-3 text-blue-800 font-semibold'>Add New Entry</Text>
                        <TouchableOpacity
                            className='w-10 h-10 flex items-center justify-center border border-gray-400 rounded pb-1'
                            onPress={() => {
                                setPopup("")
                            }}
                        >
                            <Text className="text-4xl">×</Text>
                        </TouchableOpacity>
                    </View>
                    <View>
                        <View className='flex flex-row flex-wrap border-b border-gray-400/50 justify-between rounded px-5 py-4 gap-3'>
                            <TextInput
                                className="border border-gray-400 rounded px-4 py-2 w-32"
                                type="number"
                                name="amount"
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder='Amount'
                            />
                            <TextInput
                                className="border border-gray-400 rounded px-4 py-2 w-48"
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
                        <View className='flex flex-row flex-wrap border-b border-gray-400/50 justify-between px-5 py-4 gap-3'>
                            <TextInput
                                className="border border-gray-400 rounded px-4 py-2 w-48"
                                type="number"
                                name="amount"
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder='Expense Amount'
                            />
                            <TextInput
                                className="border border-gray-400 rounded px-4 py-2 w-32"
                                type="date"
                                name="date"
                                placeholder="Enter date"
                                onChange={(e) => setDate(e.target.value)}
                            />
                            <TextInput
                                className="border border-gray-400 rounded px-4 py-2 w-full"
                                name="expenseType"
                                placeholder="Enter Expense Type"
                                onChange={(e) => setDate(e.target.value)}
                            />
                            <View className="border border-gray-400 rounded px-4 w-full">
                                <Picker
                                    selectedValue={incomeSource}
                                    onValueChange={(value) => setIncomeSource(value)}>
                                    <Picker.Item color="gray" label="Expense Type" value="" />
                                    <Picker.Item label="Bhai" value="Bhai" />
                                    <Picker.Item label="Papa" value="Papa" />
                                    <Picker.Item label="Renu" value="Renu" />
                                    <Picker.Item label="Sister" value="Sister" />
                                </Picker>
                            </View>
                        </View>
                        <View className='flex flex-row justify-between gap-2 p-6 mb-6'>
                            <TouchableOpacity
                                className="rounded px-4 py-2 bg-blue-600 text-white cursor-pointer"
                            >
                                <Text className="text-white">Reset</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="rounded px-4 py-2 bg-green-600 text-white cursor-pointer"
                                onPress={handlePostRequest}
                            >
                                <Text className="text-white">Add</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </Modal >
    )
}